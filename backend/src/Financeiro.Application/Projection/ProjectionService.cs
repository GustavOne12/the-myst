using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Projection;

/// <summary>
/// The financial projection engine. It starts from the real current balance
/// (initial balances plus every executed fact so far) and projects the future
/// month by month using only PLANNED events: planned transactions (installment
/// parts, manual planned entries) and recurring events (expanded on the fly).
/// Nothing is persisted: every call recomputes the timeline deterministically.
/// </summary>
public class ProjectionService
{
    private readonly IRepository<Transaction> _transactions;
    private readonly IRepository<Recurrence> _recurrences;
    private readonly IRepository<Account> _accounts;
    private readonly IRepository<Category> _categories;

    public ProjectionService(
        IRepository<Transaction> transactions,
        IRepository<Recurrence> recurrences,
        IRepository<Account> accounts,
        IRepository<Category> categories)
    {
        _transactions = transactions;
        _recurrences = recurrences;
        _accounts = accounts;
        _categories = categories;
    }

    /// <summary>
    /// Returns the real current balance plus a month-by-month projection for
    /// the next <paramref name="months"/> months (including the current one).
    /// </summary>
    public async Task<ProjectionOverviewDto> GetOverviewAsync(int months = 6, CancellationToken ct = default)
    {
        months = Math.Clamp(months, 1, 36);

        var today = DateOnly.FromDateTime(DateTime.Today);
        var firstMonth = new DateOnly(today.Year, today.Month, 1);

        var transactions = await _transactions.ListAllAsync(ct);
        var recurrences = await _recurrences.ListAsync(r => r.IsActive, ct);
        var accounts = await _accounts.ListAsync(a => !a.IsArchived, ct);
        var categories = await _categories.ListAllAsync(ct);

        var categoryById = categories.ToDictionary(c => c.Id);

        var currentBalance = CurrentBalance(accounts, transactions, today);
        var summaries = Project(months, firstMonth, currentBalance, transactions, recurrences, categoryById);

        return new ProjectionOverviewDto(today, currentBalance, summaries);
    }

    /// <summary>
    /// Groups the EXPENSES of the requested window (current month + next
    /// <paramref name="months"/>-1) by category. Combines facts already realized
    /// (executed expenses in the window) with planned events (planned
    /// transactions and expanded recurrences) so it reflects "how the month will
    /// end if nothing changes". Incomes are never included.
    /// </summary>
    public async Task<IReadOnlyList<CategoryExpenseDto>> GetExpensesByCategoryAsync(
        int months = 6, int offset = 0, CancellationToken ct = default)
    {
        months = Math.Clamp(months, 1, 36);
        offset = Math.Max(0, offset);

        var today = DateOnly.FromDateTime(DateTime.Today);
        var firstMonth = new DateOnly(today.Year, today.Month, 1).AddMonths(offset);
        var lastMonthEnd = firstMonth.AddMonths(months).AddDays(-1);

        var transactions = await _transactions.ListAllAsync(ct);
        var recurrences = await _recurrences.ListAsync(r => r.IsActive, ct);
        var categories = await _categories.ListAllAsync(ct);

        var categoryById = categories.ToDictionary(c => c.Id);
        var totals = new Dictionary<string, CategoryBucket>();

        static string Key(Guid? categoryId) => categoryId is Guid id ? id.ToString() : "none";

        void Add(Guid? categoryId, decimal amount)
        {
            var key = Key(categoryId);
            if (!totals.TryGetValue(key, out var bucket))
            {
                var name = categoryId is Guid id && categoryById.TryGetValue(id, out var category)
                    ? category.Name
                    : "Sem categoria";
                var color = categoryId is Guid id2 && categoryById.TryGetValue(id2, out var category2)
                    ? category2.Color
                    : null;
                totals[key] = bucket = new CategoryBucket(categoryId, name, color, 0);
            }

            bucket.Amount += amount;
        }

        for (var i = 0; i < months; i++)
        {
            var month = firstMonth.AddMonths(i);
            foreach (var ev in Expand(month, transactions, recurrences, categoryById))
            {
                if (ev.Type != TransactionType.Expense)
                    continue;
                Add(ev.CategoryId, ev.Amount);
            }
        }

        foreach (var t in transactions)
        {
            if (t.Status != TransactionStatus.Executed || t.Type != TransactionType.Expense)
                continue;
            if (t.Date < firstMonth || t.Date > lastMonthEnd)
                continue;
            Add(t.CategoryId, t.Amount);
        }

        return totals.Values
            .Where(v => v.Amount > 0)
            .OrderByDescending(v => v.Amount)
            .Select(v => new CategoryExpenseDto(v.CategoryId, v.Name, v.Color, v.Amount))
            .ToList();
    }

    private sealed record CategoryBucket(Guid? CategoryId, string? Name, string? Color, decimal InitialAmount)
    {
        public decimal Amount { get; set; } = InitialAmount;
    }

    /// <summary>
    /// Returns every planned event for a single month plus its opening and
    /// closing balances. The opening balance is the balance at the START of the
    /// month (the current month's opening equals today's real balance).
    /// </summary>
    public async Task<ProjectionMonthDto> GetMonthAsync(DateOnly month, CancellationToken ct = default)
    {
        var today = DateOnly.FromDateTime(DateTime.Today);
        var firstMonth = new DateOnly(today.Year, today.Month, 1);
        var target = new DateOnly(month.Year, month.Month, 1);
        if (target < firstMonth)
            target = firstMonth;

        var transactions = await _transactions.ListAllAsync(ct);
        var recurrences = await _recurrences.ListAsync(r => r.IsActive, ct);
        var accounts = await _accounts.ListAsync(a => !a.IsArchived, ct);
        var categories = await _categories.ListAllAsync(ct);

        var categoryById = categories.ToDictionary(c => c.Id);
        var accountNames = accounts.ToDictionary(a => a.Id, a => a.Name);

        var monthsAhead = ((target.Year - firstMonth.Year) * 12) + (target.Month - firstMonth.Month) + 1;
        var currentBalance = CurrentBalance(accounts, transactions, today);
        var summaries = Project(monthsAhead, firstMonth, currentBalance, transactions, recurrences, categoryById);

        var summary = summaries.First(s => s.Month == target);
        var items = Expand(target, transactions, recurrences, categoryById);

        return new ProjectionMonthDto(target, summary.OpeningBalance, summary.ClosingBalance,
            items.OrderBy(it => it.Date).Select(it => Map(it, accountNames)).ToList());
    }

    /// <summary>
    /// Real balance today: all initial balances plus every executed fact so far.
    /// </summary>
    private static decimal CurrentBalance(
        IReadOnlyList<Account> accounts,
        IReadOnlyList<Transaction> transactions,
        DateOnly today)
        => accounts.Sum(a => a.InitialBalance)
            + transactions
                .Where(t => t.Status == TransactionStatus.Executed && t.Date <= today)
                .Sum(t => SignedAmount(t));

    /// <summary>
    /// Chains monthly summaries starting from <paramref name="currentBalance"/>,
    /// projecting only planned events.
    /// </summary>
    private static List<ProjectionMonthSummary> Project(
        int months,
        DateOnly firstMonth,
        decimal currentBalance,
        IReadOnlyList<Transaction> transactions,
        IReadOnlyList<Recurrence> recurrences,
        IReadOnlyDictionary<Guid, Category> categories)
    {
        var summaries = new List<ProjectionMonthSummary>(months);
        var balance = currentBalance;
        var current = firstMonth;

        for (var i = 0; i < months; i++)
        {
            var items = Expand(current, transactions, recurrences, categories);

            var income = items.Where(it => it.Type == TransactionType.Income).Sum(it => it.Amount);
            var expense = items.Where(it => it.Type == TransactionType.Expense).Sum(it => it.Amount);
            var net = income - expense;

            summaries.Add(new ProjectionMonthSummary(current, income, expense, net, balance, balance + net));

            balance += net;
            current = current.AddMonths(1);
        }

        return summaries;
    }

    /// <summary>
    /// Builds every PLANNED event that hits <paramref name="month"/>: planned
    /// transactions (installment parts, manual planned entries) and expanded
    /// recurrences. Executed facts are never projected because they are already
    /// reflected in the current balance.
    /// </summary>
    private static List<ProjectionEvent> Expand(
        DateOnly month,
        IReadOnlyList<Transaction> transactions,
        IReadOnlyList<Recurrence> recurrences,
        IReadOnlyDictionary<Guid, Category> categories)
    {
        var events = new List<ProjectionEvent>();

        foreach (var t in transactions)
        {
            if (t.Status != TransactionStatus.Planned)
                continue;
            if (t.Date.Month != month.Month || t.Date.Year != month.Year)
                continue;

            events.Add(new ProjectionEvent(
                t.Id, t.Description, t.Amount, t.Type, t.Date, t.Status, t.Origin,
                t.AccountId, t.CategoryId, CategoryName(t.CategoryId, categories), CategoryColor(t.CategoryId, categories)));
        }

        foreach (var r in recurrences)
        {
            foreach (var occurrence in ExpandRecurrence(r, month))
            {
                events.Add(new ProjectionEvent(
                    r.Id, r.Description, r.Amount, r.Type, occurrence, TransactionStatus.Planned,
                    TransactionOrigin.Recurrence, r.AccountId, r.CategoryId,
                    CategoryName(r.CategoryId, categories), CategoryColor(r.CategoryId, categories)));
            }
        }

        return events;
    }

    private static string? CategoryName(Guid? categoryId, IReadOnlyDictionary<Guid, Category> categories)
        => categoryId is Guid id && categories.TryGetValue(id, out var category) ? category.Name : null;

    private static string? CategoryColor(Guid? categoryId, IReadOnlyDictionary<Guid, Category> categories)
        => categoryId is Guid id && categories.TryGetValue(id, out var category) ? category.Color : null;

    /// <summary>
    /// Expands a recurrence into the specific dates that fall inside the given
    /// month. Weekly/biweekly/monthly/yearly frequencies are supported; custom
    /// intervals are approximated to monthly occurrences.
    /// </summary>
    private static IEnumerable<DateOnly> ExpandRecurrence(Recurrence r, DateOnly month)
    {
        if (r.StartDate > month.AddMonths(1).AddDays(-1))
            yield break;
        if (r.EndDate is not null && r.EndDate < month)
            yield break;

        IEnumerable<DateOnly> occurrences = r.Frequency switch
        {
            RecurrenceFrequency.Weekly => WeeklyOccurrences(r, month),
            RecurrenceFrequency.Biweekly => BiweeklyOccurrences(r, month),
            RecurrenceFrequency.Yearly => YearlyOccurrences(r, month),
            _ => MonthlyOccurrences(r, month),
        };

        foreach (var occurrence in occurrences)
            yield return occurrence;
    }

    private static IEnumerable<DateOnly> MonthlyOccurrences(Recurrence r, DateOnly month)
    {
        var interval = Math.Max(1, r.Interval);

        var start = new DateOnly(r.StartDate.Year, r.StartDate.Month, 1);
        var monthsDiff = ((month.Year - start.Year) * 12) + (month.Month - start.Month);
        if (monthsDiff < 0 || monthsDiff % interval != 0)
            yield break;

        var day = Math.Min(r.DayOfMonth, DateTime.DaysInMonth(month.Year, month.Month));
        var candidate = new DateOnly(month.Year, month.Month, day);

        if (candidate < r.StartDate || (r.EndDate is not null && candidate > r.EndDate))
            yield break;

        yield return candidate;
    }

    private static IEnumerable<DateOnly> WeeklyOccurrences(Recurrence r, DateOnly month)
    {
        var interval = Math.Max(1, r.Interval);
        var start = new DateOnly(month.Year, month.Month, 1);
        var end = start.AddMonths(1).AddDays(-1);

        for (var day = start; day <= end; day = day.AddDays(1))
        {
            if (day < r.StartDate || (r.EndDate is not null && day > r.EndDate))
                continue;
            if (day.DayOfWeek != r.StartDate.DayOfWeek)
                continue;

            var weeksDiff = (day.DayNumber - r.StartDate.DayNumber) / 7;
            if (weeksDiff >= 0 && weeksDiff % interval == 0)
                yield return day;
        }
    }

    private static IEnumerable<DateOnly> BiweeklyOccurrences(Recurrence r, DateOnly month)
    {
        var interval = Math.Max(1, r.Interval);
        var start = new DateOnly(month.Year, month.Month, 1);
        var end = start.AddMonths(1).AddDays(-1);

        for (var day = start; day <= end; day = day.AddDays(1))
        {
            if (day < r.StartDate || (r.EndDate is not null && day > r.EndDate))
                continue;
            if (day.DayOfWeek != r.StartDate.DayOfWeek)
                continue;

            var daysDiff = day.DayNumber - r.StartDate.DayNumber;
            if (daysDiff >= 0 && daysDiff % (14 * interval) == 0)
                yield return day;
        }
    }

    private static IEnumerable<DateOnly> YearlyOccurrences(Recurrence r, DateOnly month)
    {
        if (r.StartDate.Month != month.Month || r.StartDate.Year > month.Year)
            yield break;

        var candidate = new DateOnly(month.Year, r.StartDate.Month,
            Math.Min(r.StartDate.Day, DateTime.DaysInMonth(month.Year, month.Month)));

        if (candidate >= r.StartDate && (r.EndDate is null || candidate <= r.EndDate))
            yield return candidate;
    }

    private static decimal SignedAmount(ProjectionEvent item)
        => item.Type == TransactionType.Expense ? -item.Amount : item.Amount;

    private static decimal SignedAmount(Transaction transaction)
        => transaction.Type == TransactionType.Expense ? -transaction.Amount : transaction.Amount;

    private static ProjectionItemDto Map(ProjectionEvent item, IReadOnlyDictionary<Guid, string> accountNames)
    {
        var accountName = item.AccountId is Guid accountId && accountNames.TryGetValue(accountId, out var name)
            ? name
            : null;

        return new ProjectionItemDto(
            item.Id, item.Description, item.Amount, item.Type.ToString(), item.Date,
            item.Status.ToString(), item.Origin.ToString(), item.AccountId, accountName,
            item.CategoryId, item.CategoryName, item.CategoryColor);
    }

    private sealed record ProjectionEvent(
        Guid Id,
        string Description,
        decimal Amount,
        TransactionType Type,
        DateOnly Date,
        TransactionStatus Status,
        TransactionOrigin Origin,
        Guid? AccountId,
        Guid? CategoryId,
        string? CategoryName,
        string? CategoryColor);
}

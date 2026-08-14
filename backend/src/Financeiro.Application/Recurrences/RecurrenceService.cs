using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Recurrences;

/// <summary>
/// Use cases for the Recurrences module. Recurrences are expanded on the fly
/// by the projection engine, so they never duplicate data in the timeline.
/// "Execute" materializes the current occurrence as a real transaction.
/// </summary>
public class RecurrenceService
{
    private readonly IRepository<Recurrence> _recurrences;
    private readonly IRepository<Category> _categories;
    private readonly IRepository<Transaction> _transactions;
    private readonly IUnitOfWork _uow;

    public RecurrenceService(
        IRepository<Recurrence> recurrences,
        IRepository<Category> categories,
        IRepository<Transaction> transactions,
        IUnitOfWork uow)
    {
        _recurrences = recurrences;
        _categories = categories;
        _transactions = transactions;
        _uow = uow;
    }

    public async Task<IReadOnlyList<RecurrenceDto>> GetAllAsync(CancellationToken ct = default)
    {
        var recurrences = await _recurrences.ListAsync(r => r.IsActive, ct);
        var categories = await _categories.ListAllAsync(ct);
        var byId = categories.ToDictionary(c => c.Id);
        var today = DateOnly.FromDateTime(DateTime.Today);

        return recurrences
            .OrderBy(r => r.StartDate)
            .Select(r =>
            {
                byId.TryGetValue(r.CategoryId, out var category);
                return new RecurrenceDto(
                    r.Id, r.Description, r.Amount, r.Type.ToString(), r.Frequency.ToString(),
                    r.Interval, r.DayOfMonth, r.StartDate, r.EndDate, r.IsActive,
                    r.AccountId, r.CategoryId, category?.Name, category?.Color,
                    NextOccurrence(r, today));
            })
            .ToList();
    }

    public async Task<Guid> CreateAsync(CreateRecurrenceRequest request, CancellationToken ct = default)
    {
        Validate(request);

        var recurrence = new Recurrence
        {
            Description = request.Description.Trim(),
            Amount = request.Amount,
            Type = Enum.Parse<TransactionType>(request.Type),
            Frequency = Enum.Parse<RecurrenceFrequency>(request.Frequency),
            Interval = Math.Max(1, request.Interval),
            DayOfMonth = Math.Clamp(request.DayOfMonth, 1, 31),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            AccountId = request.AccountId,
            CategoryId = request.CategoryId,
        };

        _recurrences.Add(recurrence);
        await _uow.SaveChangesAsync(ct);
        return recurrence.Id;
    }

    /// <summary>
    /// Registers one real occurrence of a recurrence as an executed transaction.
    /// The user confirms date, account, amount, category and description (all
    /// prefilled from the model but editable). Guards against registering the
    /// same occurrence twice. The balance changes only through this transaction.
    /// </summary>
    public async Task<Guid> RegisterAsync(Guid id, RegisterRecurrenceRequest request, CancellationToken ct = default)
    {
        var recurrence = await _recurrences.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Recurrence '{id}' not found.");

        if (request.AccountId == Guid.Empty)
            throw new ValidationException("Selecione a conta para registrar a ocorrência.");
        if (request.Amount <= 0)
            throw new ValidationException("Informe um valor válido para a ocorrência.");

        var existing = await _transactions.ListAsync(t =>
            t.RecurrenceId == id &&
            t.Status == TransactionStatus.Executed &&
            t.Date == request.Date, ct);

        if (existing.Count > 0)
            throw new ValidationException(
                $"Já existe um registro de '{recurrence.Description}' para {request.Date:yyyy-MM-dd}.");

        var transaction = new Transaction
        {
            Description = string.IsNullOrWhiteSpace(request.Description)
                ? recurrence.Description
                : request.Description.Trim(),
            Amount = request.Amount,
            Type = recurrence.Type,
            Date = request.Date,
            Status = TransactionStatus.Executed,
            Origin = TransactionOrigin.Recurrence,
            AccountId = request.AccountId,
            CategoryId = request.CategoryId ?? recurrence.CategoryId,
            RecurrenceId = recurrence.Id,
        };

        _transactions.Add(transaction);
        await _uow.SaveChangesAsync(ct);
        return transaction.Id;
    }

    private static void Validate(CreateRecurrenceRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Description))
            throw new ValidationException("Description is required.");
        if (request.Amount <= 0)
            throw new ValidationException("Amount must be greater than zero.");
        if (request.AccountId == Guid.Empty)
            throw new ValidationException("A conta é obrigatória para criar uma recorrência.");
        if (!Enum.TryParse<TransactionType>(request.Type, out _))
            throw new ValidationException($"Invalid transaction type '{request.Type}'.");
        if (!Enum.TryParse<RecurrenceFrequency>(request.Frequency, out _))
            throw new ValidationException($"Invalid frequency '{request.Frequency}'.");
        if (request.EndDate is not null && request.EndDate < request.StartDate)
            throw new ValidationException("End date cannot be before the start date.");
    }

    private static DateOnly? NextOccurrence(Recurrence r, DateOnly today)
    {
        if (r.EndDate is not null && r.EndDate < today)
            return null;

        return r.Frequency switch
        {
            RecurrenceFrequency.Weekly => NextWeekly(r, today),
            RecurrenceFrequency.Biweekly => NextBiweekly(r, today),
            RecurrenceFrequency.Yearly => NextYearly(r, today),
            _ => NextMonthly(r, today),
        };
    }

    private static DateOnly? NextMonthly(Recurrence r, DateOnly today)
    {
        var interval = Math.Max(1, r.Interval);
        var current = new DateOnly(today.Year, today.Month, 1);
        var start = new DateOnly(r.StartDate.Year, r.StartDate.Month, 1);

        for (var i = 0; i < 60; i++)
        {
            var month = current.AddMonths(i);
            var monthsDiff = ((month.Year - start.Year) * 12) + (month.Month - start.Month);
            if (monthsDiff < 0 || monthsDiff % interval != 0)
                continue;

            var day = Math.Min(r.DayOfMonth, DateTime.DaysInMonth(month.Year, month.Month));
            var candidate = new DateOnly(month.Year, month.Month, day);
            if (candidate < r.StartDate)
                continue;
            if (r.EndDate is not null && candidate > r.EndDate)
                return null;
            if (candidate >= today)
                return candidate;
        }

        return null;
    }

    private static DateOnly? NextWeekly(Recurrence r, DateOnly today)
    {
        var interval = Math.Max(1, r.Interval);
        var candidate = today;

        for (var i = 0; i < 400; i++)
        {
            if (candidate < r.StartDate)
            {
                candidate = r.StartDate;
                continue;
            }

            if (candidate.DayOfWeek == r.StartDate.DayOfWeek)
            {
                var weeksDiff = (candidate.DayNumber - r.StartDate.DayNumber) / 7;
                if (weeksDiff >= 0 && weeksDiff % interval == 0)
                {
                    if (r.EndDate is not null && candidate > r.EndDate)
                        return null;
                    return candidate;
                }
            }

            candidate = candidate.AddDays(1);
        }

        return null;
    }

    private static DateOnly? NextBiweekly(Recurrence r, DateOnly today)
    {
        var interval = Math.Max(1, r.Interval);
        var candidate = today;

        for (var i = 0; i < 800; i++)
        {
            if (candidate < r.StartDate)
            {
                candidate = r.StartDate;
                continue;
            }

            if (candidate.DayOfWeek == r.StartDate.DayOfWeek)
            {
                var daysDiff = candidate.DayNumber - r.StartDate.DayNumber;
                if (daysDiff >= 0 && daysDiff % (14 * interval) == 0)
                {
                    if (r.EndDate is not null && candidate > r.EndDate)
                        return null;
                    return candidate;
                }
            }

            candidate = candidate.AddDays(1);
        }

        return null;
    }

    private static DateOnly? NextYearly(Recurrence r, DateOnly today)
    {
        var startYear = Math.Max(today.Year, r.StartDate.Year);

        for (var year = startYear; year <= startYear + 5; year++)
        {
            var day = Math.Min(r.StartDate.Day, DateTime.DaysInMonth(year, r.StartDate.Month));
            var candidate = new DateOnly(year, r.StartDate.Month, day);
            if (candidate < r.StartDate)
                continue;
            if (r.EndDate is not null && candidate > r.EndDate)
                return null;
            if (candidate >= today)
                return candidate;
        }

        return null;
    }
}

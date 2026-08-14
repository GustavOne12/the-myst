using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Accounts;

/// <summary>
/// Use cases for the Accounts module. The controller only maps HTTP
/// concerns; every rule lives here.
/// </summary>
public class AccountService
{
    private readonly IRepository<Account> _accounts;
    private readonly IRepository<Transaction> _transactions;
    private readonly IUnitOfWork _uow;

    public AccountService(
        IRepository<Account> accounts,
        IRepository<Transaction> transactions,
        IUnitOfWork uow)
    {
        _accounts = accounts;
        _transactions = transactions;
        _uow = uow;
    }

    public async Task<IReadOnlyList<AccountDto>> GetAllAsync(CancellationToken ct = default)
    {
        var accounts = await _accounts.ListAsync(a => !a.IsArchived, ct);
        var balances = await LoadBalancesAsync(ct);
        return accounts
            .OrderBy(a => a.Name)
            .Select(a => Map(a, balances))
            .ToList();
    }

    public async Task<AccountDto> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var account = await _accounts.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Account '{id}' not found.");
        var balances = await LoadBalancesAsync(ct);
        return Map(account, balances);
    }

    public async Task<Guid> CreateAsync(CreateAccountRequest request, CancellationToken ct = default)
    {
        Validate(request.Name, request.Type);

        var name = request.Name.Trim();
        if (await _accounts.AnyAsync(a => a.Name == name, ct))
            throw new ValidationException($"Já existe uma conta com o nome '{name}'.");

        var account = new Account
        {
            Name = name,
            Type = Enum.Parse<AccountType>(request.Type),
            InitialBalance = 0,
            BalanceAsOfDate = DateOnly.FromDateTime(DateTime.Today),
        };

        _accounts.Add(account);
        await _uow.SaveChangesAsync(ct);
        return account.Id;
    }

    public async Task UpdateAsync(Guid id, UpdateAccountRequest request, CancellationToken ct = default)
    {
        Validate(request.Name, request.Type);

        var account = await _accounts.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Account '{id}' not found.");

        var name = request.Name.Trim();
        if (await _accounts.AnyAsync(a => a.Name == name && a.Id != id, ct))
            throw new ValidationException($"Já existe uma conta com o nome '{name}'.");

        account.Name = name;
        account.Type = Enum.Parse<AccountType>(request.Type);

        _accounts.Update(account);
        await _uow.SaveChangesAsync(ct);
    }

    public async Task ArchiveAsync(Guid id, CancellationToken ct = default)
    {
        var account = await _accounts.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Account '{id}' not found.");

        account.IsArchived = true;
        _accounts.Update(account);
        await _uow.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Adjusts the desired balance of an account to a new target. The balance is
    /// NEVER written directly: the difference is recorded as an executed
    /// transaction ("Ajuste de saldo") so the account balance keeps being a
    /// consequence of the financial history.
    /// </summary>
    public async Task<Guid> AdjustBalanceAsync(Guid id, AdjustBalanceRequest request, CancellationToken ct = default)
    {
        var account = await _accounts.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Account '{id}' not found.");

        var current = await GetBalanceAsync(id, ct);
        var difference = Math.Round(request.NewBalance - current, 2, MidpointRounding.AwayFromZero);

        if (Math.Abs(difference) < 0.005m)
            throw new ValidationException(
                "O novo saldo é igual ao saldo atual da conta. Nenhum ajuste é necessário.");

        var transaction = new Transaction
        {
            Description = "Ajuste de saldo",
            Amount = Math.Abs(difference),
            Type = difference > 0 ? TransactionType.Income : TransactionType.Expense,
            Date = DateOnly.FromDateTime(DateTime.Today),
            Status = TransactionStatus.Executed,
            Origin = TransactionOrigin.Adjustment,
            AccountId = id,
            Notes = $"Ajuste de saldo: {current:N2} → {request.NewBalance:N2}",
        };

        _transactions.Add(transaction);
        await _uow.SaveChangesAsync(ct);
        return transaction.Id;
    }

    private static void Validate(string name, string type)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ValidationException("Account name is required.");
        if (name.Trim().Length > 100)
            throw new ValidationException("Account name must not exceed 100 characters.");
        if (!Enum.TryParse<AccountType>(type, out _))
            throw new ValidationException($"Invalid account type '{type}'.");
    }

    /// <summary>
    /// Derives the current balance of every account: initial balance plus all
    /// executed transactions assigned to it (income adds, expense subtracts).
    /// </summary>
    private async Task<IReadOnlyDictionary<Guid, decimal>> LoadBalancesAsync(CancellationToken ct = default)
    {
        var transactions = await _transactions.ListAsync(t => t.Status == TransactionStatus.Executed, ct);

        return transactions
            .Where(t => t.AccountId.HasValue)
            .GroupBy(t => t.AccountId!.Value)
            .ToDictionary(
                g => g.Key,
                g => g.Sum(t => t.Type == TransactionType.Expense ? -t.Amount : t.Amount));
    }

    private async Task<decimal> GetBalanceAsync(Guid id, CancellationToken ct = default)
    {
        var balances = await LoadBalancesAsync(ct);
        var account = await _accounts.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Account '{id}' not found.");
        return account.InitialBalance + (balances.TryGetValue(id, out var delta) ? delta : 0);
    }

    private static AccountDto Map(Account a, IReadOnlyDictionary<Guid, decimal> balances)
    {
        var currentBalance = a.InitialBalance + (balances.TryGetValue(a.Id, out var delta) ? delta : 0);

        return new AccountDto(
            a.Id,
            a.Name,
            a.Type.ToString(),
            a.InitialBalance,
            a.BalanceAsOfDate,
            a.IsArchived,
            currentBalance);
    }
}

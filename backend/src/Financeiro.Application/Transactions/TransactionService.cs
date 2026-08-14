using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Transactions;

/// <summary>
/// Use cases for the Transactions module. Handles manual entries and the
/// "execute a planned event" action that turns a forecast into a fact.
/// </summary>
public class TransactionService
{
    private readonly IRepository<Transaction> _transactions;
    private readonly IRepository<Account> _accounts;
    private readonly IRepository<Category> _categories;
    private readonly IRepository<InstallmentPart> _parts;
    private readonly IUnitOfWork _uow;

    public TransactionService(
        IRepository<Transaction> transactions,
        IRepository<Account> accounts,
        IRepository<Category> categories,
        IRepository<InstallmentPart> parts,
        IUnitOfWork uow)
    {
        _transactions = transactions;
        _accounts = accounts;
        _categories = categories;
        _parts = parts;
        _uow = uow;
    }

    public async Task<IReadOnlyList<TransactionDto>> GetAllAsync(
        DateOnly? from, DateOnly? to, CancellationToken ct = default)
    {
        var transactions = from is null && to is null
            ? await _transactions.ListAllAsync(ct)
            : await _transactions.ListAsync(t =>
                (from == null || t.Date >= from) &&
                (to == null || t.Date <= to), ct);

        var accounts = await _accounts.ListAllAsync(ct);
        var categories = await _categories.ListAllAsync(ct);

        var accountNames = accounts.ToDictionary(a => a.Id, a => a.Name);
        var categoryById = categories.ToDictionary(c => c.Id);

        return transactions
            .OrderByDescending(t => t.Date)
            .ThenByDescending(t => t.CreatedAt)
            .Select(t => Map(t, accountNames, categoryById))
            .ToList();
    }

    public async Task<Guid> CreateAsync(CreateTransactionRequest request, CancellationToken ct = default)
    {
        Validate(request);

        var transaction = new Transaction
        {
            Description = request.Description.Trim(),
            Amount = request.Amount,
            Type = Enum.Parse<TransactionType>(request.Type),
            Date = request.Date,
            Status = Enum.Parse<TransactionStatus>(request.Status),
            Origin = TransactionOrigin.Manual,
            AccountId = request.AccountId,
            CategoryId = request.CategoryId,
            Notes = request.Notes,
        };

        if (transaction.Type == TransactionType.Expense && request.Amount < 0)
            transaction.Amount = -request.Amount;

        _transactions.Add(transaction);
        await _uow.SaveChangesAsync(ct);
        return transaction.Id;
    }

    /// <summary>
    /// Turns a planned event into an executed fact. If the event belongs to an
    /// installment, the related part is marked as paid as well.
    /// </summary>
    public async Task ExecuteAsync(Guid id, CancellationToken ct = default)
    {
        var transaction = await _transactions.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Transaction '{id}' not found.");

        if (transaction.Status == TransactionStatus.Executed)
            return;

        transaction.Status = TransactionStatus.Executed;

        if (transaction.InstallmentPartId is Guid partId)
        {
            var part = await _parts.GetByIdAsync(partId, ct);
            if (part is not null)
                part.Status = InstallmentStatus.Paid;
        }

        _transactions.Update(transaction);
        await _uow.SaveChangesAsync(ct);
    }

    private static void Validate(CreateTransactionRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Description))
            throw new ValidationException("Description is required.");
        if (request.Amount <= 0)
            throw new ValidationException("Amount must be greater than zero.");
        if (request.AccountId == Guid.Empty)
            throw new ValidationException("A conta é obrigatória para registrar uma movimentação.");
        if (!Enum.TryParse<TransactionType>(request.Type, out _))
            throw new ValidationException($"Invalid transaction type '{request.Type}'.");
        if (!Enum.TryParse<TransactionStatus>(request.Status, out _))
            throw new ValidationException($"Invalid transaction status '{request.Status}'.");
    }

    private static TransactionDto Map(
        Transaction t,
        IReadOnlyDictionary<Guid, string> accountNames,
        IReadOnlyDictionary<Guid, Category> categories)
    {
        categories.TryGetValue(t.CategoryId ?? Guid.Empty, out var category);

        return new TransactionDto(
            t.Id,
            t.Description,
            t.Amount,
            t.Type.ToString(),
            t.Date,
            t.Status.ToString(),
            t.Origin.ToString(),
            t.Notes,
            t.AccountId,
            t.AccountId is Guid accountId && accountNames.TryGetValue(accountId, out var name) ? name : null,
            t.CategoryId,
            category?.Name,
            category?.Color);
    }
}

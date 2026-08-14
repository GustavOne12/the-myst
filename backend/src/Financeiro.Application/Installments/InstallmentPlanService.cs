using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Installments;

/// <summary>
/// Use cases for the Installments module. Creating a plan generates all parts
/// and materializes each one as a planned transaction on the payment account's
/// timeline, so they feed the projection and can be executed individually.
/// </summary>
public class InstallmentPlanService
{
    private readonly IRepository<InstallmentPlan> _plans;
    private readonly IRepository<InstallmentPart> _parts;
    private readonly IRepository<Transaction> _transactions;
    private readonly IRepository<Account> _accounts;
    private readonly IRepository<Category> _categories;
    private readonly IUnitOfWork _uow;

    public InstallmentPlanService(
        IRepository<InstallmentPlan> plans,
        IRepository<InstallmentPart> parts,
        IRepository<Transaction> transactions,
        IRepository<Account> accounts,
        IRepository<Category> categories,
        IUnitOfWork uow)
    {
        _plans = plans;
        _parts = parts;
        _transactions = transactions;
        _accounts = accounts;
        _categories = categories;
        _uow = uow;
    }

    public async Task<IReadOnlyList<InstallmentPlanDto>> GetAllAsync(CancellationToken ct = default)
    {
        var plans = await _plans.ListAsync(p => p.Status != InstallmentPlanStatus.Cancelled, ct);
        var parts = await _parts.ListAsync(p => true, ct);
        var transactions = await _transactions.ListAllAsync(ct);
        var accounts = await _accounts.ListAllAsync(ct);
        var categories = await _categories.ListAllAsync(ct);

        var partsByPlan = parts.GroupBy(p => p.PlanId).ToDictionary(g => g.Key, g => g.ToList());
        var transactionByPart = transactions
            .Where(t => t.InstallmentPartId.HasValue)
            .ToDictionary(t => t.InstallmentPartId!.Value, t => t.Id);
        var accountNames = accounts.ToDictionary(a => a.Id, a => a.Name);
        var categoryById = categories.ToDictionary(c => c.Id);

        return plans
            .OrderByDescending(p => p.FirstDueDate)
            .Select(p =>
            {
                partsByPlan.TryGetValue(p.Id, out var planParts);
                planParts ??= [];

                categoryById.TryGetValue(p.CategoryId, out var category);
                accountNames.TryGetValue(p.PaymentAccountId, out var accountName);

                var paid = planParts.Where(pt => pt.Status == InstallmentStatus.Paid).Sum(pt => pt.Amount);
                var remaining = planParts
                    .Where(pt => pt.Status == InstallmentStatus.Pending)
                    .Sum(pt => pt.Amount);

                return new InstallmentPlanDto(
                    p.Id, p.Description, p.TotalAmount, p.InstallmentsCount, p.FirstDueDate,
                    p.Status.ToString(), p.PaymentAccountId, accountName, p.CreditCardId,
                    p.CategoryId, category?.Name, category?.Color,
                    paid, remaining,
                    planParts.OrderBy(pt => pt.Number).Select(pt =>
                        new InstallmentPartDto(
                            pt.Number, pt.Amount, pt.DueDate, pt.Status.ToString(),
                            transactionByPart.TryGetValue(pt.Id, out var txId) ? txId : null)).ToList());
            })
            .ToList();
    }

    public async Task<Guid> CreateAsync(CreateInstallmentPlanRequest request, CancellationToken ct = default)
    {
        Validate(request);

        var plan = new InstallmentPlan
        {
            Description = request.Description.Trim(),
            TotalAmount = request.TotalAmount,
            InstallmentsCount = request.InstallmentsCount,
            FirstDueDate = request.FirstDueDate,
            Status = InstallmentPlanStatus.Active,
            CategoryId = request.CategoryId,
            PaymentAccountId = request.PaymentAccountId,
            CreditCardId = request.CreditCardId,
        };

        plan.GenerateParts();

        _plans.Add(plan);

        foreach (var part in plan.Parts)
        {
            var transaction = new Transaction
            {
                Description = $"{plan.Description} — {part.Number}/{plan.InstallmentsCount}",
                Amount = part.Amount,
                Type = TransactionType.Expense,
                Date = part.DueDate,
                Status = TransactionStatus.Planned,
                Origin = TransactionOrigin.InstallmentPart,
                AccountId = plan.PaymentAccountId,
                CategoryId = plan.CategoryId,
                CreditCardId = plan.CreditCardId,
                InstallmentPartId = part.Id,
            };

            _transactions.Add(transaction);
        }

        await _uow.SaveChangesAsync(ct);
        return plan.Id;
    }

    private static void Validate(CreateInstallmentPlanRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Description))
            throw new ValidationException("Description is required.");
        if (request.TotalAmount <= 0)
            throw new ValidationException("Total amount must be greater than zero.");
        if (request.InstallmentsCount is < 2 or > 120)
            throw new ValidationException("Installments count must be between 2 and 120.");
    }

    /// <summary>
    /// Edits the installment plan as a whole, preserving financial history:
    /// — If any part was already paid, only cadastral fields may change
    ///   (description, payment account, category). Structural fields (value,
    ///   count, dates) are rejected because they would rewrite the past.
    /// — If nothing was paid, the parts are regenerated and their planned
    ///   transactions rebuilt with the new structure.
    /// </summary>
    public async Task UpdateAsync(Guid id, UpdateInstallmentPlanRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Description))
            throw new ValidationException("Description is required.");
        if (request.TotalAmount <= 0)
            throw new ValidationException("Total amount must be greater than zero.");
        if (request.InstallmentsCount is < 2 or > 120)
            throw new ValidationException("Installments count must be between 2 and 120.");

        var plan = await _plans.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Installment plan '{id}' not found.");

        var parts = await _parts.ListAsync(p => p.PlanId == id, ct);
        var hasPaid = parts.Any(p => p.Status == InstallmentStatus.Paid);

        var financialChanged =
            request.TotalAmount != plan.TotalAmount ||
            request.InstallmentsCount != plan.InstallmentsCount ||
            request.FirstDueDate != plan.FirstDueDate;

        if (hasPaid && financialChanged)
        {
            throw new ValidationException(
                "Este parcelamento possui parcelas já pagas. Alterar valor, quantidade de parcelas ou datas " +
                "modificaria o histórico financeiro registrado. Ajuste apenas a descrição, a conta de " +
                "pagamento e a categoria.");
        }

        var partIds = parts.Select(p => p.Id).ToList();
        var partTransactions = await _transactions.ListAsync(
            t => t.InstallmentPartId.HasValue && partIds.Contains(t.InstallmentPartId.Value), ct);

        if (financialChanged)
        {
            foreach (var tx in partTransactions)
                _transactions.Remove(tx);
            foreach (var part in parts)
                _parts.Remove(part);

            plan.Description = request.Description.Trim();
            plan.TotalAmount = request.TotalAmount;
            plan.InstallmentsCount = request.InstallmentsCount;
            plan.FirstDueDate = request.FirstDueDate;
            plan.CategoryId = request.CategoryId;
            plan.PaymentAccountId = request.PaymentAccountId;
            plan.CreditCardId = request.CreditCardId;

            plan.GenerateParts();
            _plans.Update(plan);

            foreach (var part in plan.Parts)
            {
                _parts.Add(part);
                _transactions.Add(new Transaction
                {
                    Description = $"{plan.Description} — {part.Number}/{plan.InstallmentsCount}",
                    Amount = part.Amount,
                    Type = TransactionType.Expense,
                    Date = part.DueDate,
                    Status = TransactionStatus.Planned,
                    Origin = TransactionOrigin.InstallmentPart,
                    AccountId = plan.PaymentAccountId,
                    CategoryId = plan.CategoryId,
                    CreditCardId = plan.CreditCardId,
                    InstallmentPartId = part.Id,
                });
            }
        }
        else
        {
            plan.Description = request.Description.Trim();
            plan.PaymentAccountId = request.PaymentAccountId;
            plan.CategoryId = request.CategoryId;
            _plans.Update(plan);

            var partNumberByTransaction = partTransactions
                .Where(t => t.InstallmentPartId.HasValue)
                .Select(t => (t, parts.FirstOrDefault(p => p.Id == t.InstallmentPartId!.Value)))
                .Where(x => x.Item2 is not null)
                .ToDictionary(x => x.t.InstallmentPartId!.Value, x => x.Item2!.Number);

            foreach (var tx in partTransactions.Where(t => t.Status == TransactionStatus.Planned))
            {
                if (tx.InstallmentPartId is Guid partId &&
                    partNumberByTransaction.TryGetValue(partId, out var partNumber))
                {
                    tx.Description = $"{plan.Description} — {partNumber}/{plan.InstallmentsCount}";
                }

                tx.AccountId = plan.PaymentAccountId;
                tx.CategoryId = plan.CategoryId;
                _transactions.Update(tx);
            }
        }

        await _uow.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Records a real payment of a pending part: the part's planned transaction
    /// is executed with the informed date, account and value (amount deducted
    /// from the selected account through that transaction — no direct balance
    /// writes). The part is marked as paid and everything stays linked.
    /// </summary>
    public async Task PayPartAsync(Guid planId, int partNumber, PayInstallmentPartRequest request, CancellationToken ct = default)
    {
        if (request.AccountId == Guid.Empty)
            throw new ValidationException("Selecione a conta utilizada para o pagamento.");
        if (request.Amount <= 0)
            throw new ValidationException("Informe um valor válido para o pagamento.");
        if (await _accounts.GetByIdAsync(request.AccountId, ct) is null)
            throw new NotFoundException($"Account '{request.AccountId}' not found.");

        var plan = await _plans.GetByIdAsync(planId, ct)
            ?? throw new NotFoundException($"Installment plan '{planId}' not found.");

        var parts = await _parts.ListAsync(p => p.PlanId == planId && p.Number == partNumber, ct);
        var part = parts.FirstOrDefault()
            ?? throw new NotFoundException($"Installment part {partNumber} not found.");

        if (part.Status == InstallmentStatus.Paid)
            throw new ValidationException($"A parcela {partNumber} de '{plan.Description}' já foi paga.");

        var transactions = await _transactions.ListAsync(t => t.InstallmentPartId == part.Id, ct);
        var transaction = transactions.FirstOrDefault()
            ?? throw new ValidationException("Parcela sem movimentação vinculada.");

        transaction.Date = request.Date;
        transaction.AccountId = request.AccountId;
        transaction.Amount = request.Amount;
        transaction.Status = TransactionStatus.Executed;

        part.Status = InstallmentStatus.Paid;

        _transactions.Update(transaction);
        _parts.Update(part);
        await _uow.SaveChangesAsync(ct);
    }
}

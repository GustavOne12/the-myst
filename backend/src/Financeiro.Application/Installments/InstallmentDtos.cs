namespace Financeiro.Application.Installments;

public sealed record InstallmentPartDto(int Number, decimal Amount, DateOnly DueDate, string Status, Guid? TransactionId);

public sealed record InstallmentPlanDto(
    Guid Id,
    string Description,
    decimal TotalAmount,
    int InstallmentsCount,
    DateOnly FirstDueDate,
    string Status,
    Guid PaymentAccountId,
    string? PaymentAccountName,
    Guid? CreditCardId,
    Guid CategoryId,
    string? CategoryName,
    string? CategoryColor,
    decimal PaidAmount,
    decimal RemainingAmount,
    IReadOnlyList<InstallmentPartDto> Parts);

public sealed record CreateInstallmentPlanRequest(
    string Description,
    decimal TotalAmount,
    int InstallmentsCount,
    DateOnly FirstDueDate,
    Guid PaymentAccountId,
    Guid? CreditCardId,
    Guid CategoryId);

public sealed record UpdateInstallmentPlanRequest(
    string Description,
    decimal TotalAmount,
    int InstallmentsCount,
    DateOnly FirstDueDate,
    Guid PaymentAccountId,
    Guid? CreditCardId,
    Guid CategoryId);

public sealed record PayInstallmentPartRequest(
    DateOnly Date,
    Guid AccountId,
    decimal Amount);

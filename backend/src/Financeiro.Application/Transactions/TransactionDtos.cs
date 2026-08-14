namespace Financeiro.Application.Transactions;

public sealed record TransactionDto(
    Guid Id,
    string Description,
    decimal Amount,
    string Type,
    DateOnly Date,
    string Status,
    string Origin,
    string? Notes,
    Guid? AccountId,
    string? AccountName,
    Guid? CategoryId,
    string? CategoryName,
    string? CategoryColor);

public sealed record CreateTransactionRequest(
    string Description,
    decimal Amount,
    string Type,
    DateOnly Date,
    string Status,
    Guid AccountId,
    Guid? CategoryId,
    string? Notes);

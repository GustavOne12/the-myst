namespace Financeiro.Application.Projection;

public sealed record ProjectionMonthSummary(
    DateOnly Month,
    decimal Income,
    decimal Expense,
    decimal Net,
    decimal OpeningBalance,
    decimal ClosingBalance);

public sealed record ProjectionOverviewDto(
    DateOnly Today,
    decimal CurrentBalance,
    IReadOnlyList<ProjectionMonthSummary> Months);

public sealed record ProjectionItemDto(
    Guid Id,
    string Description,
    decimal Amount,
    string Type,
    DateOnly Date,
    string Status,
    string Origin,
    Guid? AccountId,
    string? AccountName,
    Guid? CategoryId,
    string? CategoryName,
    string? CategoryColor);

public sealed record ProjectionMonthDto(
    DateOnly Month,
    decimal OpeningBalance,
    decimal ClosingBalance,
    IReadOnlyList<ProjectionItemDto> Items);

public sealed record CategoryExpenseDto(
    Guid? CategoryId,
    string? CategoryName,
    string? CategoryColor,
    decimal Amount);

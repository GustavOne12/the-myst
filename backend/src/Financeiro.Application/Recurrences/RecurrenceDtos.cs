namespace Financeiro.Application.Recurrences;

public sealed record RecurrenceDto(
    Guid Id,
    string Description,
    decimal Amount,
    string Type,
    string Frequency,
    int Interval,
    int DayOfMonth,
    DateOnly StartDate,
    DateOnly? EndDate,
    bool IsActive,
    Guid? AccountId,
    Guid? CategoryId,
    string? CategoryName,
    string? CategoryColor,
    DateOnly? NextOccurrence);

public sealed record CreateRecurrenceRequest(
    string Description,
    decimal Amount,
    string Type,
    string Frequency,
    int Interval,
    int DayOfMonth,
    DateOnly StartDate,
    DateOnly? EndDate,
    Guid AccountId,
    Guid CategoryId);

public sealed record RegisterRecurrenceRequest(
    DateOnly Date,
    Guid AccountId,
    decimal Amount,
    string? Description,
    Guid? CategoryId);

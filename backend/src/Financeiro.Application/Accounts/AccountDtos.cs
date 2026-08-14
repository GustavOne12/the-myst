namespace Financeiro.Application.Accounts;

public sealed record AccountDto(
    Guid Id,
    string Name,
    string Type,
    decimal InitialBalance,
    DateOnly BalanceAsOfDate,
    bool IsArchived,
    decimal CurrentBalance);

public sealed record CreateAccountRequest(
    string Name,
    string Type);

public sealed record UpdateAccountRequest(
    string Name,
    string Type);

public sealed record AdjustBalanceRequest(
    decimal NewBalance);

using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A financial account. The balance is NEVER stored: it is always derived
/// from <see cref="InitialBalance"/> plus every executed transaction on the
/// timeline from <see cref="BalanceAsOfDate"/> onwards.
/// </summary>
public class Account : Entity
{
    public string Name { get; set; } = string.Empty;
    public AccountType Type { get; set; }
    public decimal InitialBalance { get; set; }
    public DateOnly BalanceAsOfDate { get; set; }
    public bool IsArchived { get; set; }
}

using Financeiro.Domain.Common;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A credit card. Purchases made on it become cash-flow events when the
/// invoice (due on <see cref="DueDay"/>) is paid from <see cref="PaymentAccount"/>.
/// </summary>
public class CreditCard : Entity
{
    public string Name { get; set; } = string.Empty;
    public int ClosingDay { get; set; }
    public int DueDay { get; set; }
    public decimal LimitAmount { get; set; }

    public Guid PaymentAccountId { get; set; }
    public Account? PaymentAccount { get; set; }

    public bool IsArchived { get; set; }
}

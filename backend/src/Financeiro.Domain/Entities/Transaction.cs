using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A single event on the financial timeline (realized or planned).
/// Planned transactions feed the projection engine; executed ones are facts.
/// </summary>
public class Transaction : Entity
{
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public TransactionType Type { get; set; }
    public DateOnly Date { get; set; }
    public TransactionStatus Status { get; set; }
    public TransactionOrigin Origin { get; set; }
    public string? Notes { get; set; }

    public Guid? AccountId { get; set; }
    public Account? Account { get; set; }

    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }

    public Guid? CreditCardId { get; set; }
    public CreditCard? CreditCard { get; set; }

    public Guid? InstallmentPartId { get; set; }
    public InstallmentPart? InstallmentPart { get; set; }

    public Guid? RecurrenceId { get; set; }
    public Recurrence? Recurrence { get; set; }

    public Guid? TransferId { get; set; }
    public Transfer? Transfer { get; set; }
}

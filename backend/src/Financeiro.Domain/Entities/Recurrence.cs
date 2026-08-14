using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A repeating event (salary, rent, subscriptions...). It is expanded into
/// planned transactions up to <see cref="LastExpandedUntil"/>, feeding the
/// financial projection automatically.
/// </summary>
public class Recurrence : Entity
{
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public TransactionType Type { get; set; }
    public RecurrenceFrequency Frequency { get; set; }

    /// <summary>Interval between occurrences (e.g. 2 = every 2 months).</summary>
    public int Interval { get; set; } = 1;

    /// <summary>Unit used only when <see cref="Frequency"/> is Custom.</summary>
    public RecurrenceIntervalUnit? CustomUnit { get; set; }

    public int DayOfMonth { get; set; } = 1;
    public DateOnly StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public bool IsActive { get; set; } = true;

    /// <summary>
    /// Last date up to which this recurrence has already been expanded into
    /// planned transactions. Allows incremental expansion on later runs.
    /// </summary>
    public DateOnly? LastExpandedUntil { get; set; }

    public Guid? AccountId { get; set; }
    public Account? Account { get; set; }

    public Guid? CreditCardId { get; set; }
    public CreditCard? CreditCard { get; set; }

    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }
}

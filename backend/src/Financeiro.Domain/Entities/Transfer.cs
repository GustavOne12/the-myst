using Financeiro.Domain.Common;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A movement of money between two accounts. It materializes as two
/// transactions on the timeline: an expense on the origin and an income on
/// the destination, both linked by <see cref="TransferId"/>.
/// </summary>
public class Transfer : Entity
{
    public Guid FromAccountId { get; set; }
    public Account? FromAccount { get; set; }

    public Guid ToAccountId { get; set; }
    public Account? ToAccount { get; set; }

    public decimal Amount { get; set; }
    public DateOnly Date { get; set; }
    public string? Notes { get; set; }
}

using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A single installment of an <see cref="InstallmentPlan"/>. When paid, a
/// planned <see cref="Transaction"/> on the timeline becomes executed and is
/// linked to this part through Transaction.InstallmentPartId.
/// </summary>
public class InstallmentPart : Entity
{
    public Guid PlanId { get; set; }
    public InstallmentPlan? Plan { get; set; }

    public int Number { get; set; }
    public decimal Amount { get; set; }
    public DateOnly DueDate { get; set; }
    public InstallmentStatus Status { get; set; }
}

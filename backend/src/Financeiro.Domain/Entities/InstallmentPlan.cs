using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A purchase divided into installments. The plan generates all
/// <see cref="Parts"/> automatically and each part becomes a planned
/// transaction on the timeline at its due date.
/// </summary>
public class InstallmentPlan : Entity
{
    public string Description { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public int InstallmentsCount { get; set; }
    public DateOnly FirstDueDate { get; set; }
    public InstallmentPlanStatus Status { get; set; }

    public Guid CategoryId { get; set; }
    public Category? Category { get; set; }

    /// <summary>
    /// Account from which the money actually leaves (card invoice payment).
    /// </summary>
    public Guid PaymentAccountId { get; set; }
    public Account? PaymentAccount { get; set; }

    /// <summary>
    /// When set, this plan represents a purchase made on a credit card.
    /// </summary>
    public Guid? CreditCardId { get; set; }
    public CreditCard? CreditCard { get; set; }

    public ICollection<InstallmentPart> Parts { get; set; } = [];

    /// <summary>
    /// Generates all installment parts, distributing the amount so that the
    /// first part absorbs any rounding remainder and the sum equals TotalAmount.
    /// </summary>
    public void GenerateParts()
    {
        Parts.Clear();

        var baseAmount = Math.Round(TotalAmount / InstallmentsCount, 2, MidpointRounding.AwayFromZero);
        var remainder = Math.Round(TotalAmount - (baseAmount * InstallmentsCount), 2);

        for (var i = 1; i <= InstallmentsCount; i++)
        {
            var amount = i == 1 ? baseAmount + remainder : baseAmount;

            Parts.Add(new InstallmentPart
            {
                Id = Guid.NewGuid(),
                PlanId = Id,
                Number = i,
                Amount = amount,
                DueDate = FirstDueDate.AddMonths(i - 1),
                Status = InstallmentStatus.Pending,
            });
        }
    }
}

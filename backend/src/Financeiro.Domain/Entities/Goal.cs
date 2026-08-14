using Financeiro.Domain.Common;

namespace Financeiro.Domain.Entities;

/// <summary>
/// A savings target. The projection engine uses it to answer questions like
/// "how much will I have saved by this date?".
/// </summary>
public class Goal : Entity
{
    public string Name { get; set; } = string.Empty;
    public decimal TargetAmount { get; set; }
    public decimal SavedAmount { get; set; }
    public DateOnly? TargetDate { get; set; }
    public string Color { get; set; } = "#7C5CFC";
    public string? Icon { get; set; }

    public Guid? AccountId { get; set; }
    public Account? Account { get; set; }
}

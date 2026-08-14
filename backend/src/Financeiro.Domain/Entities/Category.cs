using Financeiro.Domain.Common;
using Financeiro.Domain.Enums;

namespace Financeiro.Domain.Entities;

/// <summary>
/// Classification used to group transactions and power the reports
/// (e.g. "which categories consume the most money").
/// </summary>
public class Category : Entity
{
    public string Name { get; set; } = string.Empty;
    public TransactionType Type { get; set; }
    public string Color { get; set; } = "#6366F1";
    public string? Icon { get; set; }

    public Guid? ParentId { get; set; }
    public Category? Parent { get; set; }
    public ICollection<Category> Children { get; set; } = [];
}

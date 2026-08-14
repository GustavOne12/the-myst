namespace Financeiro.Domain.Common;

/// <summary>
/// Base class for every domain entity. Provides identity and audit timestamps.
/// </summary>
public abstract class Entity
{
    public Guid Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    protected Entity()
    {
        Id = Guid.NewGuid();
        var now = DateTime.UtcNow;
        CreatedAt = now;
        UpdatedAt = now;
    }
}

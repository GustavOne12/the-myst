namespace Financeiro.Application.Common.Interfaces;

/// <summary>
/// Unit of work port. Implemented by the EF Core DbContext.
/// </summary>
public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

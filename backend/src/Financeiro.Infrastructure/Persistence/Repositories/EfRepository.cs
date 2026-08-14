using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace Financeiro.Infrastructure.Persistence.Repositories;

/// <summary>
/// Generic EF Core implementation of the repository port.
/// </summary>
public class EfRepository<T> : IRepository<T> where T : Entity
{
    protected readonly FinanceiroDbContext Db;

    public EfRepository(FinanceiroDbContext db)
    {
        Db = db;
    }

    public async Task<T?> GetByIdAsync(Guid id, CancellationToken ct = default)
        => await Db.Set<T>().FindAsync([id], ct);

    public async Task<IReadOnlyList<T>> ListAllAsync(CancellationToken ct = default)
        => await Db.Set<T>().AsNoTracking().ToListAsync(ct);

    public async Task<IReadOnlyList<T>> ListAsync(
        System.Linq.Expressions.Expression<Func<T, bool>> predicate,
        CancellationToken ct = default)
        => await Db.Set<T>().AsNoTracking().Where(predicate).ToListAsync(ct);

    public async Task<bool> AnyAsync(
        System.Linq.Expressions.Expression<Func<T, bool>> predicate,
        CancellationToken ct = default)
        => await Db.Set<T>().AnyAsync(predicate, ct);

    public void Add(T entity) => Db.Set<T>().Add(entity);
    public void Update(T entity) => Db.Set<T>().Update(entity);
    public void Remove(T entity) => Db.Set<T>().Remove(entity);
}

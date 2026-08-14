using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Financeiro.Infrastructure.Persistence;

public class FinanceiroDbContext : DbContext, IUnitOfWork
{
    public FinanceiroDbContext(DbContextOptions<FinanceiroDbContext> options) : base(options) { }

    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<CreditCard> CreditCards => Set<CreditCard>();
    public DbSet<Transaction> Transactions => Set<Transaction>();
    public DbSet<InstallmentPlan> InstallmentPlans => Set<InstallmentPlan>();
    public DbSet<InstallmentPart> InstallmentParts => Set<InstallmentPart>();
    public DbSet<Recurrence> Recurrences => Set<Recurrence>();
    public DbSet<Goal> Goals => Set<Goal>();
    public DbSet<Transfer> Transfers => Set<Transfer>();
    public DbSet<User> Users => Set<User>();

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var entry in ChangeTracker.Entries<Domain.Common.Entity>())
        {
            if (entry.State == EntityState.Modified)
                entry.Entity.UpdatedAt = DateTime.UtcNow;
        }

        return base.SaveChangesAsync(ct);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(FinanceiroDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}

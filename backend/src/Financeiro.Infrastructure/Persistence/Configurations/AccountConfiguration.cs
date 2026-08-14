using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class AccountConfiguration : IEntityTypeConfiguration<Account>
{
    public void Configure(EntityTypeBuilder<Account> builder)
    {
        builder.ToTable("Accounts");
        builder.HasKey(a => a.Id);

        builder.Property(a => a.Name).HasMaxLength(100).IsRequired();
        builder.Property(a => a.Type).HasConversion<string>().IsRequired();
        builder.Property(a => a.InitialBalance).HasPrecision(18, 2).IsRequired();
        builder.Property(a => a.BalanceAsOfDate).IsRequired();

        builder.HasIndex(a => a.Name).IsUnique();
    }
}

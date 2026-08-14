using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class GoalConfiguration : IEntityTypeConfiguration<Goal>
{
    public void Configure(EntityTypeBuilder<Goal> builder)
    {
        builder.ToTable("Goals");
        builder.HasKey(g => g.Id);

        builder.Property(g => g.Name).HasMaxLength(100).IsRequired();
        builder.Property(g => g.TargetAmount).HasPrecision(18, 2).IsRequired();
        builder.Property(g => g.SavedAmount).HasPrecision(18, 2).IsRequired();
        builder.Property(g => g.Color).HasMaxLength(9).IsRequired();
        builder.Property(g => g.Icon).HasMaxLength(50);

        builder.HasOne(g => g.Account)
            .WithMany()
            .HasForeignKey(g => g.AccountId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class InstallmentPartConfiguration : IEntityTypeConfiguration<InstallmentPart>
{
    public void Configure(EntityTypeBuilder<InstallmentPart> builder)
    {
        builder.ToTable("InstallmentParts");
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Number).IsRequired();
        builder.Property(p => p.Amount).HasPrecision(18, 2).IsRequired();
        builder.Property(p => p.DueDate).IsRequired();
        builder.Property(p => p.Status).HasConversion<string>().IsRequired();

        builder.HasIndex(p => new { p.PlanId, p.Number }).IsUnique();
    }
}

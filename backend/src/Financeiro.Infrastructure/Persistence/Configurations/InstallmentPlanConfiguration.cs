using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class InstallmentPlanConfiguration : IEntityTypeConfiguration<InstallmentPlan>
{
    public void Configure(EntityTypeBuilder<InstallmentPlan> builder)
    {
        builder.ToTable("InstallmentPlans");
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Description).HasMaxLength(200).IsRequired();
        builder.Property(p => p.TotalAmount).HasPrecision(18, 2).IsRequired();
        builder.Property(p => p.InstallmentsCount).IsRequired();
        builder.Property(p => p.FirstDueDate).IsRequired();
        builder.Property(p => p.Status).HasConversion<string>().IsRequired();

        builder.HasOne(p => p.Category)
            .WithMany()
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(p => p.PaymentAccount)
            .WithMany()
            .HasForeignKey(p => p.PaymentAccountId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(p => p.CreditCard)
            .WithMany()
            .HasForeignKey(p => p.CreditCardId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(p => p.Parts)
            .WithOne(part => part.Plan)
            .HasForeignKey(part => part.PlanId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

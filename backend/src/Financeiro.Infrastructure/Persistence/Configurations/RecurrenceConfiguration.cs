using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class RecurrenceConfiguration : IEntityTypeConfiguration<Recurrence>
{
    public void Configure(EntityTypeBuilder<Recurrence> builder)
    {
        builder.ToTable("Recurrences");
        builder.HasKey(r => r.Id);

        builder.Property(r => r.Description).HasMaxLength(200).IsRequired();
        builder.Property(r => r.Amount).HasPrecision(18, 2).IsRequired();
        builder.Property(r => r.Type).HasConversion<string>().IsRequired();
        builder.Property(r => r.Frequency).HasConversion<string>().IsRequired();
        builder.Property(r => r.CustomUnit).HasConversion<string>();
        builder.Property(r => r.DayOfMonth).IsRequired();
        builder.Property(r => r.StartDate).IsRequired();

        builder.HasOne(r => r.Account)
            .WithMany()
            .HasForeignKey(r => r.AccountId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.CreditCard)
            .WithMany()
            .HasForeignKey(r => r.CreditCardId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(r => r.Category)
            .WithMany()
            .HasForeignKey(r => r.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.ToTable("Transactions");
        builder.HasKey(t => t.Id);

        builder.Property(t => t.Description).HasMaxLength(200).IsRequired();
        builder.Property(t => t.Amount).HasPrecision(18, 2).IsRequired();
        builder.Property(t => t.Type).HasConversion<string>().IsRequired();
        builder.Property(t => t.Status).HasConversion<string>().IsRequired();
        builder.Property(t => t.Origin).HasConversion<string>().IsRequired();
        builder.Property(t => t.Notes).HasMaxLength(500);

        builder.HasOne(t => t.Account)
            .WithMany()
            .HasForeignKey(t => t.AccountId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.Category)
            .WithMany()
            .HasForeignKey(t => t.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.CreditCard)
            .WithMany()
            .HasForeignKey(t => t.CreditCardId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.InstallmentPart)
            .WithMany()
            .HasForeignKey(t => t.InstallmentPartId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.Recurrence)
            .WithMany()
            .HasForeignKey(t => t.RecurrenceId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(t => t.Transfer)
            .WithMany()
            .HasForeignKey(t => t.TransferId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(t => t.Date);
        builder.HasIndex(t => t.Status);
    }
}

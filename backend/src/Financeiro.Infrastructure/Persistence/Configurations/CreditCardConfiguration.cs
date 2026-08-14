using Financeiro.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Financeiro.Infrastructure.Persistence.Configurations;

public class CreditCardConfiguration : IEntityTypeConfiguration<CreditCard>
{
    public void Configure(EntityTypeBuilder<CreditCard> builder)
    {
        builder.ToTable("CreditCards");
        builder.HasKey(c => c.Id);

        builder.Property(c => c.Name).HasMaxLength(100).IsRequired();
        builder.Property(c => c.ClosingDay).IsRequired();
        builder.Property(c => c.DueDay).IsRequired();
        builder.Property(c => c.LimitAmount).HasPrecision(18, 2).IsRequired();

        builder.HasOne(c => c.PaymentAccount)
            .WithMany()
            .HasForeignKey(c => c.PaymentAccountId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

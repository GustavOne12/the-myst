using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace Financeiro.Infrastructure.Persistence;

/// <summary>
/// Seeds reference data (default categories) so the app is usable on first run.
/// </summary>
public static class DbInitializer
{
    public static async Task SeedAsync(FinanceiroDbContext db)
    {
        if (await db.Categories.AnyAsync())
            return;

        var categories = new List<Category>
        {
            new() { Name = "Salário", Type = TransactionType.Income, Color = "#22C55E", Icon = "banknote" },
            new() { Name = "Freelance", Type = TransactionType.Income, Color = "#3B82F6", Icon = "briefcase" },
            new() { Name = "Rendimentos", Type = TransactionType.Income, Color = "#6366F1", Icon = "trending-up" },
            new() { Name = "Outros", Type = TransactionType.Income, Color = "#6B7280", Icon = "ellipsis" },

            new() { Name = "Moradia", Type = TransactionType.Expense, Color = "#EF4444", Icon = "home" },
            new() { Name = "Alimentação", Type = TransactionType.Expense, Color = "#F59E0B", Icon = "utensils" },
            new() { Name = "Transporte", Type = TransactionType.Expense, Color = "#3B82F6", Icon = "car" },
            new() { Name = "Saúde", Type = TransactionType.Expense, Color = "#22C55E", Icon = "heart-pulse" },
            new() { Name = "Lazer", Type = TransactionType.Expense, Color = "#7C5CFC", Icon = "sparkles" },
            new() { Name = "Educação", Type = TransactionType.Expense, Color = "#6366F1", Icon = "graduation-cap" },
            new() { Name = "Assinaturas", Type = TransactionType.Expense, Color = "#3B82F6", Icon = "repeat" },
            new() { Name = "Compras", Type = TransactionType.Expense, Color = "#EF4444", Icon = "shopping-bag" },
            new() { Name = "Outros", Type = TransactionType.Expense, Color = "#6B7280", Icon = "ellipsis" },
        };

        db.Categories.AddRange(categories);
        await db.SaveChangesAsync();
    }
}

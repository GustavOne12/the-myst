using Financeiro.Application.Accounts;
using Financeiro.Application.Auth;
using Financeiro.Application.Categories;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Application.Installments;
using Financeiro.Application.Projection;
using Financeiro.Application.Recurrences;
using Financeiro.Application.Transactions;
using Financeiro.Infrastructure.Persistence;
using Financeiro.Infrastructure.Persistence.Repositories;
using Financeiro.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Financeiro.Infrastructure;

/// <summary>
/// Composition root for the infrastructure layer.
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Financeiro") ?? "Data Source=financeiro.db";

        services.AddDbContext<FinanceiroDbContext>(options =>
            options.UseSqlite(connectionString));

        services.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<FinanceiroDbContext>());

        services.AddScoped<AccountService>();
        services.AddScoped<CategoryService>();
        services.AddScoped<TransactionService>();
        services.AddScoped<RecurrenceService>();
        services.AddScoped<InstallmentPlanService>();
        services.AddScoped<ProjectionService>();
        services.AddScoped<AuthService>();

        services.AddSingleton<IPasswordHasher, PasswordHasher>();

        return services;
    }
}

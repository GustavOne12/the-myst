using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;
using Financeiro.Domain.Enums;

namespace Financeiro.Application.Categories;

/// <summary>
/// Use cases for the Categories module.
/// </summary>
public class CategoryService
{
    private readonly IRepository<Category> _categories;
    private readonly IUnitOfWork _uow;

    public CategoryService(IRepository<Category> categories, IUnitOfWork uow)
    {
        _categories = categories;
        _uow = uow;
    }

    public async Task<IReadOnlyList<CategoryDto>> GetAllAsync(CancellationToken ct = default)
    {
        var categories = await _categories.ListAllAsync(ct);
        return categories
            .OrderBy(c => c.Type)
            .ThenBy(c => c.Name)
            .Select(Map)
            .ToList();
    }

    public async Task<IReadOnlyList<CategoryDto>> GetByTypeAsync(TransactionType type, CancellationToken ct = default)
    {
        var categories = await _categories.ListAsync(c => c.Type == type, ct);
        return categories.OrderBy(c => c.Name).Select(Map).ToList();
    }

    public async Task<Guid> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default)
    {
        Validate(request.Name, request.Type, request.Color);

        var name = request.Name.Trim();
        if (await _categories.AnyAsync(c => c.Name == name && c.Type.ToString() == request.Type, ct))
            throw new ValidationException($"Já existe uma categoria '{name}' desse tipo.");

        var category = new Category
        {
            Name = name,
            Type = Enum.Parse<TransactionType>(request.Type),
            Color = request.Color,
            Icon = request.Icon,
        };

        _categories.Add(category);
        await _uow.SaveChangesAsync(ct);
        return category.Id;
    }

    private static void Validate(string name, string type, string color)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ValidationException("Category name is required.");
        if (name.Trim().Length > 100)
            throw new ValidationException("Category name must not exceed 100 characters.");
        if (!Enum.TryParse<TransactionType>(type, out _))
            throw new ValidationException($"Invalid category type '{type}'.");
        if (string.IsNullOrWhiteSpace(color))
            throw new ValidationException("Category color is required.");
    }

    private static CategoryDto Map(Category c) => new(
        c.Id,
        c.Name,
        c.Type.ToString(),
        c.Color,
        c.Icon);
}

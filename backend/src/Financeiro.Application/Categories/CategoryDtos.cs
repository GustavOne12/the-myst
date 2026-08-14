namespace Financeiro.Application.Categories;

public sealed record CategoryDto(
    Guid Id,
    string Name,
    string Type,
    string Color,
    string? Icon);

public sealed record CreateCategoryRequest(
    string Name,
    string Type,
    string Color,
    string? Icon);

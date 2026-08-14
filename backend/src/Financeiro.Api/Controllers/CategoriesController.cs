using Financeiro.Application.Categories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/categories")]
public class CategoriesController : ControllerBase
{
    private readonly CategoryService _categories;

    public CategoriesController(CategoryService categories)
    {
        _categories = categories;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _categories.GetAllAsync(ct));

    [HttpGet("type/{type}")]
    public async Task<IActionResult> GetByType(string type, CancellationToken ct)
    {
        if (!Enum.TryParse<Financeiro.Domain.Enums.TransactionType>(type, out var parsed))
            return BadRequest(new { message = $"Invalid transaction type '{type}'." });

        return Ok(await _categories.GetByTypeAsync(parsed, ct));
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCategoryRequest request, CancellationToken ct)
    {
        var id = await _categories.CreateAsync(request, ct);
        var category = (await _categories.GetAllAsync(ct)).FirstOrDefault(c => c.Id == id);
        return CreatedAtAction(nameof(GetAll), new { }, category);
    }
}

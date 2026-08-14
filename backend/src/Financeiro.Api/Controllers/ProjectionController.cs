using Financeiro.Application.Projection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/projection")]
public class ProjectionController : ControllerBase
{
    private readonly ProjectionService _projection;

    public ProjectionController(ProjectionService projection)
    {
        _projection = projection;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview([FromQuery] int months = 6, CancellationToken ct = default)
        => Ok(await _projection.GetOverviewAsync(months, ct));

    [HttpGet("month")]
    public async Task<IActionResult> GetMonth([FromQuery] DateOnly month, CancellationToken ct = default)
        => Ok(await _projection.GetMonthAsync(month, ct));

    [HttpGet("expenses-by-category")]
    public async Task<IActionResult> GetExpensesByCategory(
        [FromQuery] int months = 6, [FromQuery] int offset = 0, CancellationToken ct = default)
        => Ok(await _projection.GetExpensesByCategoryAsync(months, offset, ct));
}

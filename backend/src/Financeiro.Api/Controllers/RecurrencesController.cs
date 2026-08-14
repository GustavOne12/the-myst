using Financeiro.Application.Recurrences;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/recurrences")]
public class RecurrencesController : ControllerBase
{
    private readonly RecurrenceService _recurrences;

    public RecurrencesController(RecurrenceService recurrences)
    {
        _recurrences = recurrences;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _recurrences.GetAllAsync(ct));

    [HttpPost]
    public async Task<IActionResult> Create(CreateRecurrenceRequest request, CancellationToken ct)
    {
        var id = await _recurrences.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetAll), new { }, new { id });
    }

    [HttpPost("{id:guid}/register")]
    public async Task<IActionResult> Register(Guid id, RegisterRecurrenceRequest request, CancellationToken ct)
    {
        var transactionId = await _recurrences.RegisterAsync(id, request, ct);
        return Ok(new { id = transactionId });
    }
}

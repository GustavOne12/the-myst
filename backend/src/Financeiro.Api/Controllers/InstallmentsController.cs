using Financeiro.Application.Installments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/installments")]
public class InstallmentsController : ControllerBase
{
    private readonly InstallmentPlanService _installments;

    public InstallmentsController(InstallmentPlanService installments)
    {
        _installments = installments;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _installments.GetAllAsync(ct));

    [HttpPost]
    public async Task<IActionResult> Create(CreateInstallmentPlanRequest request, CancellationToken ct)
    {
        var id = await _installments.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetAll), new { }, new { id });
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateInstallmentPlanRequest request, CancellationToken ct)
    {
        await _installments.UpdateAsync(id, request, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/parts/{partNumber:int}/pay")]
    public async Task<IActionResult> PayPart(Guid id, int partNumber, PayInstallmentPartRequest request, CancellationToken ct)
    {
        await _installments.PayPartAsync(id, partNumber, request, ct);
        return Ok(new { id });
    }
}

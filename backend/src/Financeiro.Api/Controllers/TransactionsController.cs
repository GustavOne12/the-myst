using Financeiro.Application.Transactions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/transactions")]
public class TransactionsController : ControllerBase
{
    private readonly TransactionService _transactions;

    public TransactionsController(TransactionService transactions)
    {
        _transactions = transactions;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] DateOnly? from,
        [FromQuery] DateOnly? to,
        CancellationToken ct)
        => Ok(await _transactions.GetAllAsync(from, to, ct));

    [HttpPost]
    public async Task<IActionResult> Create(CreateTransactionRequest request, CancellationToken ct)
    {
        var id = await _transactions.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetAll), new { }, new { id });
    }

    [HttpPost("{id:guid}/execute")]
    public async Task<IActionResult> Execute(Guid id, CancellationToken ct)
    {
        await _transactions.ExecuteAsync(id, ct);
        return Ok(new { id });
    }
}

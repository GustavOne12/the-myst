using Financeiro.Application.Accounts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Financeiro.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/accounts")]
public class AccountsController : ControllerBase
{
    private readonly AccountService _accounts;

    public AccountsController(AccountService accounts)
    {
        _accounts = accounts;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _accounts.GetAllAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => Ok(await _accounts.GetByIdAsync(id, ct));

    [HttpPost]
    public async Task<IActionResult> Create(CreateAccountRequest request, CancellationToken ct)
    {
        var id = await _accounts.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id }, await _accounts.GetByIdAsync(id, ct));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, UpdateAccountRequest request, CancellationToken ct)
    {
        await _accounts.UpdateAsync(id, request, ct);
        return Ok(await _accounts.GetByIdAsync(id, ct));
    }

    [HttpPost("{id:guid}/adjust-balance")]
    public async Task<IActionResult> AdjustBalance(Guid id, AdjustBalanceRequest request, CancellationToken ct)
    {
        var transactionId = await _accounts.AdjustBalanceAsync(id, request, ct);
        return Ok(new { id = transactionId });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Archive(Guid id, CancellationToken ct)
    {
        await _accounts.ArchiveAsync(id, ct);
        return NoContent();
    }
}

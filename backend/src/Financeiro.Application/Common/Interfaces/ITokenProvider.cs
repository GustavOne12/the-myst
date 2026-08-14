namespace Financeiro.Application.Common.Interfaces;

/// <summary>
/// Creates signed tokens for authenticated users.
/// </summary>
public interface ITokenProvider
{
    string CreateToken(Guid userId, string email);
}
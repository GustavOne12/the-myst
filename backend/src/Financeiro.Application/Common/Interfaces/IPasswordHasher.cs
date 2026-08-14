namespace Financeiro.Application.Common.Interfaces;

/// <summary>
/// Hashes and verifies passwords. Kept as an abstraction so the crypto
/// implementation stays in the Infrastructure layer.
/// </summary>
public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hash, string password);
}
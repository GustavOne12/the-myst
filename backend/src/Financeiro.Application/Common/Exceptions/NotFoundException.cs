namespace Financeiro.Application.Common.Exceptions;

/// <summary>
/// Thrown when a requested aggregate does not exist.
/// Translated to 404 Not Found by the API layer.
/// </summary>
public class NotFoundException : Exception
{
    public NotFoundException(string message) : base(message) { }
}

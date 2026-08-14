namespace Financeiro.Application.Common.Exceptions;

/// <summary>
/// Thrown when business validation fails.
/// Translated to 400 Bad Request by the API layer.
/// </summary>
public class ValidationException : Exception
{
    public ValidationException(string message) : base(message) { }
}

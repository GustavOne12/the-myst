using Financeiro.Domain.Common;

namespace Financeiro.Domain.Entities;

/// <summary>
/// The single owner account used to protect the personal finance data.
/// Only one user is allowed (the owner); all data is scoped to this app instance.
/// </summary>
public class User : Entity
{
    public string Email { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
}
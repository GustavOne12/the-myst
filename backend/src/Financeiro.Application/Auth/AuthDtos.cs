namespace Financeiro.Application.Auth;

public record RegisterRequest(string Email, string Password, string DisplayName);

public record LoginRequest(string Email, string Password);

public record AuthResponse(string Token, Guid UserId, string Email, string DisplayName);

public record UserDto(Guid Id, string Email, string DisplayName);
using Financeiro.Application.Common.Exceptions;
using Financeiro.Application.Common.Interfaces;
using Financeiro.Domain.Entities;

namespace Financeiro.Application.Auth;

/// <summary>
/// Use cases for the authentication module. The app allows a single owner
/// account: the first registration creates it and later registrations are rejected.
/// </summary>
public class AuthService
{
    private readonly IRepository<User> _users;
    private readonly IUnitOfWork _uow;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ITokenProvider _tokenProvider;

    public AuthService(
        IRepository<User> users,
        IUnitOfWork uow,
        IPasswordHasher passwordHasher,
        ITokenProvider tokenProvider)
    {
        _users = users;
        _uow = uow;
        _passwordHasher = passwordHasher;
        _tokenProvider = tokenProvider;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct = default)
    {
        ValidateRegister(request);

        if (await _users.AnyAsync(_ => true, ct))
            throw new ValidationException(
                "Já existe uma conta cadastrada neste sistema. Use o login para entrar.");

        var email = request.Email.Trim().ToLowerInvariant();
        var user = new User
        {
            Email = email,
            DisplayName = request.DisplayName.Trim(),
            PasswordHash = _passwordHasher.Hash(request.Password),
        };

        _users.Add(user);
        await _uow.SaveChangesAsync(ct);

        return BuildResponse(user);
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = (await _users.ListAsync(u => u.Email == email, ct)).FirstOrDefault();

        if (user is null || !_passwordHasher.Verify(user.PasswordHash, request.Password))
            return null;

        return BuildResponse(user);
    }

    public async Task<UserDto> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("Usuário não encontrado.");

        return new UserDto(user.Id, user.Email, user.DisplayName);
    }

    private AuthResponse BuildResponse(User user)
        => new(_tokenProvider.CreateToken(user.Id, user.Email), user.Id, user.Email, user.DisplayName);

    private static void ValidateRegister(RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || !request.Email.Contains('@'))
            throw new ValidationException("Informe um e-mail válido.");
        if (request.Email.Trim().Length > 200)
            throw new ValidationException("O e-mail não pode exceder 200 caracteres.");
        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            throw new ValidationException("A senha deve ter pelo menos 6 caracteres.");
        if (string.IsNullOrWhiteSpace(request.DisplayName))
            throw new ValidationException("Informe um nome.");
    }
}
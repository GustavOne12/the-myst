using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Financeiro.Application.Common.Interfaces;
using Microsoft.IdentityModel.Tokens;

namespace Financeiro.Api.Auth;

/// <summary>
/// Signs short-lived HS256 JWTs using the key from configuration.
/// The key must be overridden via the Auth__Key environment variable in production.
/// </summary>
public sealed class JwtTokenProvider : ITokenProvider
{
    private readonly SymmetricSecurityKey _key;
    private readonly string _issuer;
    private readonly string _audience;
    private readonly double _tokenDays;

    public JwtTokenProvider(IConfiguration configuration)
    {
        var section = configuration.GetSection("Auth");
        _key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            section["Key"] ?? throw new InvalidOperationException("Auth:Key is not configured.")));
        _issuer = section["Issuer"] ?? "gds-financeiro";
        _audience = section["Audience"] ?? "gds-financeiro";
        _tokenDays = section.GetValue<double>("TokenDays", 7);
    }

    public string CreateToken(Guid userId, string email)
    {
        var now = DateTime.UtcNow;
        var token = new JwtSecurityToken(
            issuer: _issuer,
            audience: _audience,
            claims:
            [
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, email),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            ],
            notBefore: now,
            expires: now.AddDays(_tokenDays),
            signingCredentials: new SigningCredentials(_key, SecurityAlgorithms.HmacSha256));

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
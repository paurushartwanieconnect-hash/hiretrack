using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthController(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    // ── LOGIN ──────────────────────────────────────────────────────
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            return BadRequest(new { message = "Email and password are required." });

        var user = await _db.Users.FirstOrDefaultAsync(u =>
            u.Email.ToLower() == dto.Email.ToLower() && u.IsActive);

        if (user == null || !VerifyPassword(dto.Password, user.PasswordHash))
            return Unauthorized(new { message = "Invalid email or password." });

        var token = GenerateJwt(user);
        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = user.Role,
            Name = user.Name,
            Email = user.Email,
            UserId = user.Id,
            LinkedId = user.LinkedId
        });
    }

    // ── REGISTER (Candidate self-register) ────────────────────────
    [HttpPost("register/candidate")]
    public async Task<IActionResult> RegisterCandidate([FromBody] RegisterCandidateDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
            return Conflict(new { message = "Email already registered." });

        // Create candidate record
        var candidate = new Candidate
        {
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone ?? string.Empty,
            Position = dto.Position ?? string.Empty,
            Status = "New",
            AppliedDate = DateTime.UtcNow
        };
        _db.Candidates.Add(candidate);
        await _db.SaveChangesAsync();

        // Create user account
        var user = new AppUser
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = HashPassword(dto.Password),
            Role = "Candidate",
            LinkedId = candidate.Id
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = GenerateJwt(user);
        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = user.Role,
            Name = user.Name,
            Email = user.Email,
            UserId = user.Id,
            LinkedId = user.LinkedId
        });
    }

    // ── REGISTER INTERVIEWER (by admin) ───────────────────────────
    [HttpPost("register/interviewer")]
    public async Task<IActionResult> RegisterInterviewer([FromBody] RegisterInterviewerDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
            return Conflict(new { message = "Email already registered." });

        // Find or create interviewer record
        var interviewer = await _db.Interviewers.FirstOrDefaultAsync(i => i.Email.ToLower() == dto.Email.ToLower());
        if (interviewer == null)
        {
            interviewer = new Interviewer
            {
                Name = dto.Name,
                Email = dto.Email,
                Department = dto.Department ?? "Engineering",
                Designation = dto.Designation ?? "Interviewer"
            };
            _db.Interviewers.Add(interviewer);
            await _db.SaveChangesAsync();
        }

        var user = new AppUser
        {
            Name = interviewer.Name,
            Email = interviewer.Email,
            PasswordHash = HashPassword(dto.Password),
            Role = "Interviewer",
            LinkedId = interviewer.Id
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = GenerateJwt(user);
        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = user.Role,
            Name = user.Name,
            Email = user.Email,
            UserId = user.Id,
            LinkedId = user.LinkedId
        });
    }

    // ── ME ─────────────────────────────────────────────────────────
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var authHeader = Request.Headers["Authorization"].ToString();
        if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
            return Unauthorized();

        var token = authHeader.Replace("Bearer ", "");
        var principal = ValidateToken(token);
        if (principal == null) return Unauthorized();

        var email = principal.FindFirst(ClaimTypes.Email)?.Value;
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null) return Unauthorized();

        return Ok(new AuthResponseDto
        {
            Token = token,
            Role = user.Role,
            Name = user.Name,
            Email = user.Email,
            UserId = user.Id,
            LinkedId = user.LinkedId
        });
    }

    // ── HELPERS ───────────────────────────────────────────────────
    private string GenerateJwt(AppUser user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            _config["Jwt:Key"] ?? "HireTrackSuperSecretKey2024!@#$"));

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("linkedId", user.LinkedId?.ToString() ?? ""),
        };

        var token = new JwtSecurityToken(
            issuer: "HireTrack",
            audience: "HireTrack",
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string HashPassword(string password)
    {
        using var sha = SHA256.Create();
        var bytes = sha.ComputeHash(Encoding.UTF8.GetBytes(password + "HireTrackSalt"));
        return Convert.ToBase64String(bytes);
    }

    private static bool VerifyPassword(string password, string hash)
        => HashPassword(password) == hash;

    private ClaimsPrincipal? ValidateToken(string token)
    {
        try
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                _config["Jwt:Key"] ?? "HireTrackSuperSecretKey2024!@#$"));

            var handler = new JwtSecurityTokenHandler();
            return handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuer = false,
                ValidateAudience = false,
                ValidateLifetime = true,
                IssuerSigningKey = key
            }, out _);
        }
        catch { return null; }
    }
}

// ── DTOs ──────────────────────────────────────────────────────────
public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class RegisterCandidateDto
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Position { get; set; }
}

public class RegisterInterviewerDto
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? Department { get; set; }
    public string? Designation { get; set; }
}

public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int UserId { get; set; }
    public int? LinkedId { get; set; }
}

using InterviewAPI.Data;
using InterviewAPI.DTOs;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CandidatesController : ControllerBase
{
    private readonly AppDbContext _db;

    public CandidatesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] string? search)
    {
        var query = _db.Candidates.Include(c => c.Interviews).AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(c => c.Status == status);

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(c => c.Name.Contains(search) || c.Email.Contains(search) || c.Position.Contains(search));

        var candidates = await query
            .OrderByDescending(c => c.AppliedDate)
            .Select(c => new CandidateResponseDto
            {
                Id = c.Id,
                Name = c.Name,
                Email = c.Email,
                Phone = c.Phone,
                Position = c.Position,
                ResumeUrl = c.ResumeUrl,
                AppliedDate = c.AppliedDate,
                Status = c.Status,
                InterviewCount = c.Interviews.Count
            })
            .ToListAsync();

        return Ok(candidates);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var c = await _db.Candidates.Include(c => c.Interviews).ThenInclude(i => i.Interviewer)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (c == null) return NotFound();

        return Ok(new CandidateResponseDto
        {
            Id = c.Id,
            Name = c.Name,
            Email = c.Email,
            Phone = c.Phone,
            Position = c.Position,
            ResumeUrl = c.ResumeUrl,
            AppliedDate = c.AppliedDate,
            Status = c.Status,
            InterviewCount = c.Interviews.Count
        });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CandidateCreateDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email))
            return BadRequest(new { message = "Name and email are required." });

        var candidate = new Candidate
        {
            Name = dto.Name.Trim(),
            Email = dto.Email.Trim(),
            Phone = dto.Phone?.Trim() ?? string.Empty,
            Position = dto.Position?.Trim() ?? string.Empty,
            ResumeUrl = dto.ResumeUrl?.Trim() ?? string.Empty,
            Status = dto.Status ?? "New",
            AppliedDate = DateTime.UtcNow
        };

        _db.Candidates.Add(candidate);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = candidate.Id }, new CandidateResponseDto
        {
            Id = candidate.Id,
            Name = candidate.Name,
            Email = candidate.Email,
            Phone = candidate.Phone,
            Position = candidate.Position,
            ResumeUrl = candidate.ResumeUrl,
            AppliedDate = candidate.AppliedDate,
            Status = candidate.Status,
            InterviewCount = 0
        });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CandidateUpdateDto dto)
    {
        var candidate = await _db.Candidates.FindAsync(id);
        if (candidate == null) return NotFound();

        candidate.Name = dto.Name;
        candidate.Email = dto.Email;
        candidate.Phone = dto.Phone;
        candidate.Position = dto.Position;
        candidate.Status = dto.Status;
        candidate.ResumeUrl = dto.ResumeUrl ?? candidate.ResumeUrl;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var candidate = await _db.Candidates.FindAsync(id);
        if (candidate == null) return NotFound();

        candidate.Status = status;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var candidate = await _db.Candidates.FindAsync(id);
        if (candidate == null) return NotFound();

        _db.Candidates.Remove(candidate);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("bulk-status")]
    public async Task<IActionResult> BulkUpdateStatus([FromBody] BulkStatusDto dto)
    {
        var candidates = await _db.Candidates.Where(c => dto.Ids.Contains(c.Id)).ToListAsync();
        foreach (var c in candidates) c.Status = dto.Status;
        await _db.SaveChangesAsync();
        return Ok(new { updated = candidates.Count });
    }

    [HttpPost("bulk-delete")]
    public async Task<IActionResult> BulkDelete([FromBody] List<int> ids)
    {
        var candidates = await _db.Candidates.Where(c => ids.Contains(c.Id)).ToListAsync();
        _db.Candidates.RemoveRange(candidates);
        await _db.SaveChangesAsync();
        return Ok(new { deleted = candidates.Count });
    }

    [HttpGet("export")]
    public async Task<IActionResult> Export()
    {
        var candidates = await _db.Candidates
            .Include(c => c.Interviews)
            .OrderByDescending(c => c.AppliedDate)
            .ToListAsync();

        var csv = new System.Text.StringBuilder();
        csv.AppendLine("ID,Name,Email,Phone,Position,Status,Applied Date,Interview Count");
        foreach (var c in candidates)
        {
            csv.AppendLine($"{c.Id},{Escape(c.Name)},{Escape(c.Email)},{Escape(c.Phone)},{Escape(c.Position)},{c.Status},{c.AppliedDate:yyyy-MM-dd},{c.Interviews.Count}");
        }

        return File(System.Text.Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"candidates_{DateTime.UtcNow:yyyyMMdd}.csv");
    }

    private static string Escape(string val) => val.Contains(',') ? $"\"{val}\"" : val;
}

public class BulkStatusDto
{
    public List<int> Ids { get; set; } = new();
    public string Status { get; set; } = string.Empty;
}

using InterviewAPI.Data;
using InterviewAPI.DTOs;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CodeInterviewsController : ControllerBase
{
    private readonly AppDbContext _db;

    public CodeInterviewsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.CodeInterviews
            .Include(c => c.Candidate)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new CodeInterviewResponseDto
            {
                Id = c.Id,
                CandidateId = c.CandidateId,
                CandidateName = c.Candidate.Name,
                Title = c.Title,
                Description = c.Description,
                Language = c.Language,
                StarterCode = c.StarterCode,
                SolutionCode = c.SolutionCode,
                CandidateCode = c.CandidateCode,
                Status = c.Status,
                Score = c.Score,
                Notes = c.Notes,
                CreatedAt = c.CreatedAt,
                StartedAt = c.StartedAt,
                CompletedAt = c.CompletedAt
            })
            .ToListAsync();
        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var c = await _db.CodeInterviews.Include(x => x.Candidate).FirstOrDefaultAsync(x => x.Id == id);
        if (c == null) return NotFound();

        return Ok(new CodeInterviewResponseDto
        {
            Id = c.Id,
            CandidateId = c.CandidateId,
            CandidateName = c.Candidate.Name,
            Title = c.Title,
            Description = c.Description,
            Language = c.Language,
            StarterCode = c.StarterCode,
            SolutionCode = c.SolutionCode,
            CandidateCode = c.CandidateCode,
            Status = c.Status,
            Score = c.Score,
            Notes = c.Notes,
            CreatedAt = c.CreatedAt,
            StartedAt = c.StartedAt,
            CompletedAt = c.CompletedAt
        });
    }

    [HttpPost]
    public async Task<IActionResult> Create(CodeInterviewCreateDto dto)
    {
        var ci = new CodeInterview
        {
            CandidateId = dto.CandidateId,
            Title = dto.Title,
            Description = dto.Description,
            Language = dto.Language,
            StarterCode = dto.StarterCode,
            SolutionCode = dto.SolutionCode
        };

        _db.CodeInterviews.Add(ci);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = ci.Id }, ci);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CodeInterviewUpdateDto dto)
    {
        var ci = await _db.CodeInterviews.FindAsync(id);
        if (ci == null) return NotFound();

        if (dto.CandidateCode != null) ci.CandidateCode = dto.CandidateCode;
        if (!string.IsNullOrEmpty(dto.Status)) ci.Status = dto.Status;
        if (dto.Score.HasValue) ci.Score = dto.Score;
        if (dto.Notes != null) ci.Notes = dto.Notes;

        if (dto.Status == "InProgress" && ci.StartedAt == null)
            ci.StartedAt = DateTime.UtcNow;

        if (dto.Status == "Completed" && ci.CompletedAt == null)
            ci.CompletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ci = await _db.CodeInterviews.FindAsync(id);
        if (ci == null) return NotFound();
        _db.CodeInterviews.Remove(ci);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

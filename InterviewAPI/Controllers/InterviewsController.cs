using InterviewAPI.Data;
using InterviewAPI.DTOs;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InterviewsController : ControllerBase
{
    private readonly AppDbContext _db;

    public InterviewsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] int? candidateId)
    {
        var query = _db.Interviews
            .Include(i => i.Candidate)
            .Include(i => i.Interviewer)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(i => i.Status == status);

        if (candidateId.HasValue)
            query = query.Where(i => i.CandidateId == candidateId);

        var interviews = await query
            .OrderByDescending(i => i.ScheduledAt)
            .Select(i => new InterviewResponseDto
            {
                Id = i.Id,
                CandidateId = i.CandidateId,
                CandidateName = i.Candidate.Name,
                CandidatePosition = i.Candidate.Position,
                InterviewerId = i.InterviewerId,
                InterviewerName = i.Interviewer.Name,
                InterviewerDepartment = i.Interviewer.Department,
                ScheduledAt = i.ScheduledAt,
                Type = i.Type,
                Mode = i.Mode,
                Status = i.Status,
                Rating = i.Rating,
                Feedback = i.Feedback,
                MeetingLink = i.MeetingLink,
                CreatedAt = i.CreatedAt
            })
            .ToListAsync();

        return Ok(interviews);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var i = await _db.Interviews
            .Include(i => i.Candidate)
            .Include(i => i.Interviewer)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (i == null) return NotFound();

        return Ok(new InterviewResponseDto
        {
            Id = i.Id,
            CandidateId = i.CandidateId,
            CandidateName = i.Candidate.Name,
            CandidatePosition = i.Candidate.Position,
            InterviewerId = i.InterviewerId,
            InterviewerName = i.Interviewer.Name,
            InterviewerDepartment = i.Interviewer.Department,
            ScheduledAt = i.ScheduledAt,
            Type = i.Type,
            Mode = i.Mode,
            Status = i.Status,
            Rating = i.Rating,
            Feedback = i.Feedback,
            MeetingLink = i.MeetingLink,
            CreatedAt = i.CreatedAt
        });
    }

    [HttpPost]
    public async Task<IActionResult> Create(InterviewCreateDto dto)
    {
        var interview = new Interview
        {
            CandidateId = dto.CandidateId,
            InterviewerId = dto.InterviewerId,
            ScheduledAt = dto.ScheduledAt,
            Type = dto.Type,
            Mode = dto.Mode,
            MeetingLink = dto.MeetingLink
        };

        _db.Interviews.Add(interview);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = interview.Id }, interview);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, InterviewUpdateDto dto)
    {
        var interview = await _db.Interviews.FindAsync(id);
        if (interview == null) return NotFound();

        interview.ScheduledAt = dto.ScheduledAt;
        interview.Type = dto.Type;
        interview.Mode = dto.Mode;
        interview.Status = dto.Status;
        interview.Rating = dto.Rating;
        interview.Feedback = dto.Feedback;
        interview.MeetingLink = dto.MeetingLink;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var interview = await _db.Interviews.FindAsync(id);
        if (interview == null) return NotFound();

        _db.Interviews.Remove(interview);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

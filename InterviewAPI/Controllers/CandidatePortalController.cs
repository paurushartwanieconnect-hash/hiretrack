using InterviewAPI.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/portal/candidate")]
public class CandidatePortalController : ControllerBase
{
    private readonly AppDbContext _db;
    public CandidatePortalController(AppDbContext db) => _db = db;

    // Get candidate's own profile + all interviews
    [HttpGet("{candidateId}")]
    public async Task<IActionResult> GetMyDashboard(int candidateId)
    {
        var candidate = await _db.Candidates
            .Include(c => c.Interviews).ThenInclude(i => i.Interviewer)
            .FirstOrDefaultAsync(c => c.Id == candidateId);

        if (candidate == null) return NotFound();

        var interviews = candidate.Interviews.Select(i => new
        {
            i.Id,
            i.ScheduledAt,
            i.Type,
            i.Mode,
            i.Status,
            i.Rating,
            i.Feedback,
            i.MeetingLink,
            InterviewerName = i.Interviewer?.Name ?? "TBD",
            InterviewerDesignation = i.Interviewer?.Designation ?? "",
        }).OrderByDescending(i => i.ScheduledAt).ToList();

        // Code interviews assigned to this candidate
        var codeInterviews = await _db.CodeInterviews
            .Where(ci => ci.CandidateId == candidateId)
            .Select(ci => new
            {
                ci.Id,
                ci.Title,
                ci.Description,
                ci.Language,
                ci.Status,
                ci.Score,
                ci.CreatedAt,
                ci.StarterCode
            })
            .ToListAsync();

        var nextInterview = candidate.Interviews
            .Where(i => i.ScheduledAt > DateTime.UtcNow && i.Status == "Scheduled")
            .OrderBy(i => i.ScheduledAt)
            .FirstOrDefault();

        return Ok(new
        {
            candidate = new
            {
                candidate.Id,
                candidate.Name,
                candidate.Email,
                candidate.Phone,
                candidate.Position,
                candidate.Status,
                candidate.AppliedDate,
                candidate.ResumeUrl
            },
            stats = new
            {
                totalInterviews = interviews.Count,
                completedInterviews = interviews.Count(i => i.Status == "Completed"),
                upcomingInterviews = interviews.Count(i => i.Status == "Scheduled"),
                avgRating = interviews.Where(i => i.Rating != null).Any()
                    ? Math.Round(interviews.Where(i => i.Rating != null).Average(i => (double)i.Rating!), 1)
                    : 0,
                codeTests = codeInterviews.Count
            },
            interviews,
            codeInterviews,
            nextInterview = nextInterview == null ? null : new
            {
                nextInterview.ScheduledAt,
                nextInterview.Type,
                nextInterview.Mode,
                nextInterview.MeetingLink,
                InterviewerName = nextInterview.Interviewer?.Name ?? "TBD"
            }
        });
    }

    // Get open job positions (candidate can see what's available)
    [HttpGet("jobs")]
    public async Task<IActionResult> GetJobs()
    {
        var jobs = await _db.JobPositions
            .Where(j => j.IsActive)
            .Select(j => new { j.Id, j.Title, j.Department, j.Description, j.Location, j.Type, j.Openings, j.PostedDate })
            .ToListAsync();
        return Ok(jobs);
    }
}

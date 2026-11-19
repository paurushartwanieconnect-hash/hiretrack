using InterviewAPI.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/portal/interviewer")]
public class InterviewerPortalController : ControllerBase
{
    private readonly AppDbContext _db;
    public InterviewerPortalController(AppDbContext db) => _db = db;

    [HttpGet("{interviewerId}")]
    public async Task<IActionResult> GetMyDashboard(int interviewerId)
    {
        var interviewer = await _db.Interviewers
            .Include(i => i.Interviews).ThenInclude(iv => iv.Candidate)
            .FirstOrDefaultAsync(i => i.Id == interviewerId);

        if (interviewer == null) return NotFound();

        var interviews = interviewer.Interviews.Select(iv => new
        {
            iv.Id,
            iv.ScheduledAt,
            iv.Type,
            iv.Mode,
            iv.Status,
            iv.Rating,
            iv.Feedback,
            iv.MeetingLink,
            CandidateName = iv.Candidate?.Name ?? "Unknown",
            CandidatePosition = iv.Candidate?.Position ?? "",
            CandidateEmail = iv.Candidate?.Email ?? "",
            CandidateId = iv.CandidateId
        }).OrderByDescending(iv => iv.ScheduledAt).ToList();

        var today = DateTime.UtcNow.Date;
        var todayInterviews = interviews.Where(iv => iv.ScheduledAt.Date == today).ToList();
        var pending = interviews.Where(iv => iv.Status == "Scheduled" && iv.ScheduledAt > DateTime.UtcNow).ToList();
        var needFeedback = interviews.Where(iv => iv.Status == "Completed" && iv.Feedback == null).ToList();

        return Ok(new
        {
            interviewer = new
            {
                interviewer.Id,
                interviewer.Name,
                interviewer.Email,
                interviewer.Department,
                interviewer.Designation
            },
            stats = new
            {
                totalInterviews = interviews.Count,
                todayCount = todayInterviews.Count,
                pendingCount = pending.Count,
                needFeedbackCount = needFeedback.Count,
                avgRating = interviews.Where(iv => iv.Rating != null).Any()
                    ? Math.Round(interviews.Where(iv => iv.Rating != null).Average(iv => (double)iv.Rating!), 1)
                    : 0
            },
            upcomingInterviews = pending.OrderBy(iv => iv.ScheduledAt).Take(10).ToList(),
            recentInterviews = interviews.Where(iv => iv.Status == "Completed").Take(10).ToList(),
            needFeedback = needFeedback.Take(5).ToList(),
            todayInterviews
        });
    }

    // Submit feedback for an interview
    [HttpPatch("{interviewerId}/interviews/{interviewId}/feedback")]
    public async Task<IActionResult> SubmitFeedback(int interviewerId, int interviewId, [FromBody] FeedbackDto dto)
    {
        var interview = await _db.Interviews
            .FirstOrDefaultAsync(iv => iv.Id == interviewId && iv.InterviewerId == interviewerId);

        if (interview == null) return NotFound(new { message = "Interview not found or not assigned to you." });

        interview.Status = "Completed";
        interview.Rating = dto.Rating;
        interview.Feedback = dto.Feedback;

        await _db.SaveChangesAsync();
        return Ok(new { message = "Feedback submitted successfully." });
    }
}

public class FeedbackDto
{
    public int Rating { get; set; }
    public string Feedback { get; set; } = string.Empty;
}

using InterviewAPI.Data;
using InterviewAPI.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;

    public DashboardController(AppDbContext db) => _db = db;

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var today = DateTime.UtcNow.Date;
        var monthStart = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);

        var totalCandidates = await _db.Candidates.CountAsync();
        var totalInterviews = await _db.Interviews.CountAsync();

        var scheduledToday = await _db.Interviews
            .Where(i => i.ScheduledAt.Date == today && i.Status == "Scheduled")
            .CountAsync();

        var hiredThisMonth = await _db.Candidates
            .Where(c => c.Status == "Hired" && c.AppliedDate >= monthStart)
            .CountAsync();

        var openPositions = await _db.JobPositions.Where(j => j.IsActive).CountAsync();

        var pendingFeedback = await _db.Interviews
            .Where(i => i.Status == "Completed" && i.Feedback == null)
            .CountAsync();

        var candidatesByStatus = await _db.Candidates
            .GroupBy(c => c.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count);

        var interviewsByType = await _db.Interviews
            .GroupBy(i => i.Type)
            .Select(g => new { Type = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Type, x => x.Count);

        var upcomingInterviews = await _db.Interviews
            .Include(i => i.Candidate)
            .Include(i => i.Interviewer)
            .Where(i => i.ScheduledAt >= DateTime.UtcNow && i.Status == "Scheduled")
            .OrderBy(i => i.ScheduledAt)
            .Take(5)
            .Select(i => new UpcomingInterviewDto
            {
                Id = i.Id,
                CandidateName = i.Candidate.Name,
                Position = i.Candidate.Position,
                InterviewerName = i.Interviewer.Name,
                ScheduledAt = i.ScheduledAt,
                Type = i.Type,
                Mode = i.Mode
            })
            .ToListAsync();

        var stats = new DashboardStatsDto
        {
            TotalCandidates = totalCandidates,
            TotalInterviews = totalInterviews,
            ScheduledToday = scheduledToday,
            HiredThisMonth = hiredThisMonth,
            OpenPositions = openPositions,
            PendingFeedback = pendingFeedback,
            CandidatesByStatus = candidatesByStatus,
            InterviewsByType = interviewsByType,
            UpcomingInterviews = upcomingInterviews,
            RecentActivities = new List<RecentActivityDto>
            {
                new() { Title = "New Candidate", Description = "Anjali Verma applied for Software Engineer", Icon = "user", Color = "blue", Time = DateTime.UtcNow.AddHours(-1) },
                new() { Title = "Interview Scheduled", Description = "Technical round for Rohit Gupta", Icon = "calendar", Color = "green", Time = DateTime.UtcNow.AddHours(-3) },
                new() { Title = "Offer Extended", Description = "Meera Patel received an offer", Icon = "check", Color = "purple", Time = DateTime.UtcNow.AddHours(-5) }
            }
        };

        return Ok(stats);
    }
}

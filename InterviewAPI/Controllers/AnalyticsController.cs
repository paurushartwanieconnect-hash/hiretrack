using InterviewAPI.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly AppDbContext _db;
    public AnalyticsController(AppDbContext db) => _db = db;

    [HttpGet("hiring-funnel")]
    public async Task<IActionResult> HiringFunnel()
    {
        var statuses = new[] { "New", "Screening", "Interview", "Offer", "Hired" };
        var counts = await _db.Candidates
            .GroupBy(c => c.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync();

        var funnel = statuses.Select(s => new
        {
            stage = s,
            count = counts.FirstOrDefault(x => x.Status == s)?.Count ?? 0
        });

        return Ok(funnel);
    }

    [HttpGet("weekly-applications")]
    public async Task<IActionResult> WeeklyApplications()
    {
        var sixWeeksAgo = DateTime.UtcNow.AddDays(-42);
        var candidates = await _db.Candidates
            .Where(c => c.AppliedDate >= sixWeeksAgo)
            .ToListAsync();

        var weekly = Enumerable.Range(0, 6).Select(i =>
        {
            var weekStart = DateTime.UtcNow.AddDays(-7 * (5 - i)).Date;
            var weekEnd = weekStart.AddDays(7);
            return new
            {
                week = weekStart.ToString("MMM dd"),
                applications = candidates.Count(c => c.AppliedDate >= weekStart && c.AppliedDate < weekEnd),
                hired = candidates.Count(c => c.AppliedDate >= weekStart && c.AppliedDate < weekEnd && c.Status == "Hired")
            };
        });

        return Ok(weekly);
    }

    [HttpGet("by-department")]
    public async Task<IActionResult> ByDepartment()
    {
        var jobs = await _db.JobPositions.ToListAsync();
        var candidates = await _db.Candidates.ToListAsync();

        var deptStats = jobs
            .GroupBy(j => j.Department)
            .Select(g => new
            {
                department = g.Key,
                openings = g.Sum(j => j.Openings),
                applications = candidates.Count(c => g.Any(j => c.Position.Contains(j.Title.Split(' ')[0]))),
                hired = candidates.Count(c => c.Status == "Hired" && g.Any(j => c.Position.Contains(j.Title.Split(' ')[0])))
            })
            .Where(x => x.openings > 0);

        return Ok(deptStats);
    }

    [HttpGet("interview-outcomes")]
    public async Task<IActionResult> InterviewOutcomes()
    {
        var outcomes = await _db.Interviews
            .GroupBy(i => i.Status)
            .Select(g => new { status = g.Key, count = g.Count() })
            .ToListAsync();

        return Ok(outcomes);
    }

    [HttpGet("avg-time-to-hire")]
    public async Task<IActionResult> AvgTimeToHire()
    {
        var hired = await _db.Candidates
            .Where(c => c.Status == "Hired")
            .ToListAsync();

        var avgDays = hired.Count > 0
            ? hired.Average(c => (DateTime.UtcNow - c.AppliedDate).TotalDays)
            : 0;

        return Ok(new { avgDays = Math.Round(avgDays, 1), totalHired = hired.Count });
    }

    [HttpGet("top-positions")]
    public async Task<IActionResult> TopPositions()
    {
        var top = await _db.Candidates
            .GroupBy(c => c.Position)
            .Select(g => new { position = g.Key, count = g.Count() })
            .OrderByDescending(x => x.count)
            .Take(5)
            .ToListAsync();

        return Ok(top);
    }
}

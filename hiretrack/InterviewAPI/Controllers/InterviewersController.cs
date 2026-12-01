using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InterviewersController : ControllerBase
{
    private readonly AppDbContext _db;

    public InterviewersController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var interviewers = await _db.Interviewers
            .Where(i => i.IsActive)
            .Include(i => i.Interviews)
            .Select(i => new
            {
                i.Id,
                i.Name,
                i.Email,
                i.Department,
                i.Designation,
                i.IsActive,
                InterviewCount = i.Interviews.Count
            })
            .ToListAsync();

        return Ok(interviewers);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Interviewer interviewer)
    {
        _db.Interviewers.Add(interviewer);
        await _db.SaveChangesAsync();
        return Ok(interviewer);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Interviewer dto)
    {
        var interviewer = await _db.Interviewers.FindAsync(id);
        if (interviewer == null) return NotFound();

        interviewer.Name = dto.Name;
        interviewer.Email = dto.Email;
        interviewer.Department = dto.Department;
        interviewer.Designation = dto.Designation;
        interviewer.IsActive = dto.IsActive;

        await _db.SaveChangesAsync();
        return NoContent();
    }
}

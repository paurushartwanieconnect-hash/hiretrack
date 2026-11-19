using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JobPositionsController : ControllerBase
{
    private readonly AppDbContext _db;

    public JobPositionsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var positions = await _db.JobPositions
            .OrderByDescending(j => j.PostedDate)
            .ToListAsync();
        return Ok(positions);
    }

    [HttpPost]
    public async Task<IActionResult> Create(JobPosition position)
    {
        _db.JobPositions.Add(position);
        await _db.SaveChangesAsync();
        return Ok(position);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, JobPosition dto)
    {
        var position = await _db.JobPositions.FindAsync(id);
        if (position == null) return NotFound();

        position.Title = dto.Title;
        position.Department = dto.Department;
        position.Description = dto.Description;
        position.Location = dto.Location;
        position.Type = dto.Type;
        position.Openings = dto.Openings;
        position.IsActive = dto.IsActive;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var position = await _db.JobPositions.FindAsync(id);
        if (position == null) return NotFound();

        _db.JobPositions.Remove(position);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

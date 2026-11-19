using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotesController : ControllerBase
{
    private readonly AppDbContext _db;
    public NotesController(AppDbContext db) => _db = db;

    [HttpGet("candidate/{candidateId}")]
    public async Task<IActionResult> GetByCandidateId(int candidateId)
    {
        var notes = await _db.CandidateNotes
            .Where(n => n.CandidateId == candidateId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
        return Ok(notes);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CandidateNote note)
    {
        note.CreatedAt = DateTime.UtcNow;
        _db.CandidateNotes.Add(note);
        await _db.SaveChangesAsync();
        return Ok(note);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var note = await _db.CandidateNotes.FindAsync(id);
        if (note == null) return NotFound();
        _db.CandidateNotes.Remove(note);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

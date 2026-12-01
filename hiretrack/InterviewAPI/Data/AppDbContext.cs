using InterviewAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Candidate>      Candidates      => Set<Candidate>();
    public DbSet<Interview>      Interviews      => Set<Interview>();
    public DbSet<Interviewer>    Interviewers    => Set<Interviewer>();
    public DbSet<JobPosition>    JobPositions    => Set<JobPosition>();
    public DbSet<CodeInterview>  CodeInterviews  => Set<CodeInterview>();
    public DbSet<CandidateNote>  CandidateNotes  => Set<CandidateNote>();
    public DbSet<AppUser>        Users           => Set<AppUser>();

    // No HasData here — all seeding done in Program.cs for InMemory compatibility
}

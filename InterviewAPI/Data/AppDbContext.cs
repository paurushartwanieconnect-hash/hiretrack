using InterviewAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace InterviewAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Candidate> Candidates => Set<Candidate>();
    public DbSet<Interview> Interviews => Set<Interview>();
    public DbSet<Interviewer> Interviewers => Set<Interviewer>();
    public DbSet<JobPosition> JobPositions => Set<JobPosition>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed Interviewers
        modelBuilder.Entity<Interviewer>().HasData(
            new Interviewer { Id = 1, Name = "Rahul Sharma", Email = "rahul@company.com", Department = "Engineering", Designation = "Senior Engineer" },
            new Interviewer { Id = 2, Name = "Priya Singh", Email = "priya@company.com", Department = "HR", Designation = "HR Manager" },
            new Interviewer { Id = 3, Name = "Amit Kumar", Email = "amit@company.com", Department = "Engineering", Designation = "Tech Lead" }
        );

        // Seed Job Positions
        modelBuilder.Entity<JobPosition>().HasData(
            new JobPosition { Id = 1, Title = "Software Engineer", Department = "Engineering", Description = "Build scalable applications", Location = "Delhi", Type = "Full-Time", Openings = 3 },
            new JobPosition { Id = 2, Title = "Product Manager", Department = "Product", Description = "Drive product roadmap", Location = "Mumbai", Type = "Full-Time", Openings = 1 },
            new JobPosition { Id = 3, Title = "UI/UX Designer", Department = "Design", Description = "Design beautiful interfaces", Location = "Bangalore", Type = "Full-Time", Openings = 2 }
        );

        // Seed Candidates
        modelBuilder.Entity<Candidate>().HasData(
            new Candidate { Id = 1, Name = "Anjali Verma", Email = "anjali@gmail.com", Phone = "9876543210", Position = "Software Engineer", Status = "Interview", AppliedDate = DateTime.UtcNow.AddDays(-10) },
            new Candidate { Id = 2, Name = "Rohit Gupta", Email = "rohit@gmail.com", Phone = "9876543211", Position = "Product Manager", Status = "Screening", AppliedDate = DateTime.UtcNow.AddDays(-5) },
            new Candidate { Id = 3, Name = "Meera Patel", Email = "meera@gmail.com", Phone = "9876543212", Position = "UI/UX Designer", Status = "Hired", AppliedDate = DateTime.UtcNow.AddDays(-20) },
            new Candidate { Id = 4, Name = "Suresh Nair", Email = "suresh@gmail.com", Phone = "9876543213", Position = "Software Engineer", Status = "Rejected", AppliedDate = DateTime.UtcNow.AddDays(-15) },
            new Candidate { Id = 5, Name = "Kavita Joshi", Email = "kavita@gmail.com", Phone = "9876543214", Position = "Software Engineer", Status = "New", AppliedDate = DateTime.UtcNow.AddDays(-2) }
        );
    }
}

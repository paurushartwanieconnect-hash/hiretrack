using System.Security.Cryptography;
using System.Text;
using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(opt =>
        opt.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
    options.AddPolicy("AllowAll", p =>
        p.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader()));

// â”€â”€ Database: SQLite (persistent across restarts) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
var dbPath = Path.Combine(builder.Environment.ContentRootPath, "hiretrack.db");
Console.WriteLine($"âœ… SQLite DB path: {dbPath}");
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlite($"Data Source={dbPath}"));

var app = builder.Build();

// â”€â”€ Hash helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
static string H(string pw)
{
    using var sha = SHA256.Create();
    return Convert.ToBase64String(sha.ComputeHash(Encoding.UTF8.GetBytes(pw + "HireTrackSalt")));
}

// â”€â”€ Migrate + Seed â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (!db.Users.Any())
    {
        try
        {
            db.Interviewers.AddRange(
                new Interviewer { Id = 1, Name = "Rahul Sharma", Email = "rahul@company.com", Department = "Engineering", Designation = "Senior Engineer" },
                new Interviewer { Id = 2, Name = "Priya Singh",  Email = "priya@company.com", Department = "HR",          Designation = "HR Manager"      },
                new Interviewer { Id = 3, Name = "Amit Kumar",   Email = "amit@company.com",  Department = "Engineering", Designation = "Tech Lead"       }
            );

            db.JobPositions.AddRange(
                new JobPosition { Id = 1, Title = "Software Engineer", Department = "Engineering", Description = "Build scalable applications",   Location = "Delhi",     Type = "Full-Time", Openings = 3, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-30) },
                new JobPosition { Id = 2, Title = "Product Manager",   Department = "Product",     Description = "Drive product roadmap",         Location = "Mumbai",    Type = "Full-Time", Openings = 1, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-20) },
                new JobPosition { Id = 3, Title = "UI/UX Designer",    Department = "Design",      Description = "Design beautiful interfaces",   Location = "Bangalore", Type = "Full-Time", Openings = 2, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-15) }
            );

            db.Candidates.AddRange(
                new Candidate { Id = 1, Name = "Anjali Verma", Email = "anjali@gmail.com",  Phone = "9876543210", Position = "Software Engineer", Status = "Interview", AppliedDate = DateTime.UtcNow.AddDays(-10) },
                new Candidate { Id = 2, Name = "Rohit Gupta",  Email = "rohit@gmail.com",   Phone = "9876543211", Position = "Product Manager",   Status = "Screening", AppliedDate = DateTime.UtcNow.AddDays(-5)  },
                new Candidate { Id = 3, Name = "Meera Patel",  Email = "meera@gmail.com",   Phone = "9876543212", Position = "UI/UX Designer",    Status = "Hired",     AppliedDate = DateTime.UtcNow.AddDays(-20) },
                new Candidate { Id = 4, Name = "Suresh Nair",  Email = "suresh@gmail.com",  Phone = "9876543213", Position = "Software Engineer", Status = "Rejected",  AppliedDate = DateTime.UtcNow.AddDays(-15) },
                new Candidate { Id = 5, Name = "Kavita Joshi", Email = "kavita@gmail.com",  Phone = "9876543214", Position = "Software Engineer", Status = "New",       AppliedDate = DateTime.UtcNow.AddDays(-2)  }
            );
            await db.SaveChangesAsync();

            db.Interviews.AddRange(
                new Interview { Id = 1, CandidateId = 1, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(2),  Type = "Technical", Mode = "Online",    Status = "Scheduled", MeetingLink = "https://meet.google.com/abc-def-ghi" },
                new Interview { Id = 2, CandidateId = 1, InterviewerId = 2, ScheduledAt = DateTime.UtcNow.AddDays(-3), Type = "HR",        Mode = "Online",    Status = "Completed", Rating = 4, Feedback = "Great communication skills." },
                new Interview { Id = 3, CandidateId = 2, InterviewerId = 3, ScheduledAt = DateTime.UtcNow.AddDays(1),  Type = "Technical", Mode = "In-Person", Status = "Scheduled" },
                new Interview { Id = 4, CandidateId = 3, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(-7), Type = "Final",     Mode = "Online",    Status = "Completed", Rating = 5, Feedback = "Excellent candidate." }
            );

            db.CodeInterviews.AddRange(
                new CodeInterview { Id = 1, CandidateId = 1, Title = "Two Sum Problem",  Language = "javascript", Description = "Find two indices that add to target.", Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-3), StarterCode = "function twoSum(nums, target) {\n    // Write your solution here\n};\n\nconsole.log(twoSum([2,7,11,15], 9));", SolutionCode = "" },
                new CodeInterview { Id = 2, CandidateId = 2, Title = "Reverse a String", Language = "python",     Description = "Reverse a string in-place.",            Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-1), StarterCode = "def reverse_string(s):\n    pass", SolutionCode = "" }
            );
            await db.SaveChangesAsync();

            db.Users.AddRange(
                new AppUser { Id = 1, Name = "Paurush Artwani", Email = "admin@hiretrack.com", PasswordHash = H("admin123"),  Role = "Admin",       LinkedId = null, IsActive = true },
                new AppUser { Id = 2, Name = "Rahul Sharma",    Email = "rahul@company.com",   PasswordHash = H("rahul123"),  Role = "Interviewer", LinkedId = 1,    IsActive = true },
                new AppUser { Id = 3, Name = "Priya Singh",     Email = "priya@company.com",   PasswordHash = H("priya123"),  Role = "Interviewer", LinkedId = 2,    IsActive = true },
                new AppUser { Id = 4, Name = "Amit Kumar",      Email = "amit@company.com",    PasswordHash = H("amit123"),   Role = "Interviewer", LinkedId = 3,    IsActive = true },
                new AppUser { Id = 5, Name = "Anjali Verma",    Email = "anjali@gmail.com",    PasswordHash = H("anjali123"), Role = "Candidate",   LinkedId = 1,    IsActive = true },
                new AppUser { Id = 6, Name = "Rohit Gupta",     Email = "rohit@gmail.com",     PasswordHash = H("rohit123"),  Role = "Candidate",   LinkedId = 2,    IsActive = true },
                new AppUser { Id = 7, Name = "Meera Patel",     Email = "meera@gmail.com",     PasswordHash = H("meera123"),  Role = "Candidate",   LinkedId = 3,    IsActive = true }
            );
            await db.SaveChangesAsync();
            Console.WriteLine("âœ… Seed data loaded.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"âŒ Seed ERROR: {ex.Message}");
        }
    }
    else
    {
        Console.WriteLine($"â„¹ï¸  DB has {db.Users.Count()} users â€” skipping seed.");
    }
}

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "InterviewAPI v1");
    c.RoutePrefix = "swagger";
});

app.UseCors("AllowAll");
app.MapControllers();

Console.WriteLine("HireTrack API Running âœ…");
Console.WriteLine("Admin: admin@hiretrack.com / admin123");

app.Run();

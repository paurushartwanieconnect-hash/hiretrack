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

// ── Database ───────────────────────────────────────────────────────
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")!;
bool useInMemory = false;

try
{
    using var tcp = new System.Net.Sockets.TcpClient();
    useInMemory = !tcp.ConnectAsync("paurush-db", 3306).Wait(1500);
}
catch { useInMemory = true; }

if (useInMemory)
{
    Console.WriteLine("⚠️  MySQL unreachable — using In-Memory database.");
    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseInMemoryDatabase("InterviewDB"));
}
else
{
    Console.WriteLine("✅ MySQL connected.");
    builder.Services.AddDbContext<AppDbContext>(opt =>
        opt.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString),
            x => x.EnableRetryOnFailure(3)));
}

var app = builder.Build();

// ── Seed ───────────────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (useInMemory && !db.Interviewers.Any())
    {
        // Interviewers
        db.Interviewers.AddRange(
            new Interviewer { Id = 1, Name = "Rahul Sharma",  Email = "rahul@company.com",  Department = "Engineering", Designation = "Senior Engineer" },
            new Interviewer { Id = 2, Name = "Priya Singh",   Email = "priya@company.com",  Department = "HR",          Designation = "HR Manager"      },
            new Interviewer { Id = 3, Name = "Amit Kumar",    Email = "amit@company.com",   Department = "Engineering", Designation = "Tech Lead"       }
        );

        // Job positions
        db.JobPositions.AddRange(
            new JobPosition { Id = 1, Title = "Software Engineer", Department = "Engineering", Description = "Build scalable applications",   Location = "Delhi",     Type = "Full-Time", Openings = 3 },
            new JobPosition { Id = 2, Title = "Product Manager",   Department = "Product",     Description = "Drive product roadmap",         Location = "Mumbai",    Type = "Full-Time", Openings = 1 },
            new JobPosition { Id = 3, Title = "UI/UX Designer",    Department = "Design",      Description = "Design beautiful interfaces",   Location = "Bangalore", Type = "Full-Time", Openings = 2 }
        );

        // Candidates
        db.Candidates.AddRange(
            new Candidate { Id = 1, Name = "Anjali Verma", Email = "anjali@gmail.com",  Phone = "9876543210", Position = "Software Engineer", Status = "Interview", AppliedDate = DateTime.UtcNow.AddDays(-10) },
            new Candidate { Id = 2, Name = "Rohit Gupta",  Email = "rohit@gmail.com",   Phone = "9876543211", Position = "Product Manager",   Status = "Screening", AppliedDate = DateTime.UtcNow.AddDays(-5)  },
            new Candidate { Id = 3, Name = "Meera Patel",  Email = "meera@gmail.com",   Phone = "9876543212", Position = "UI/UX Designer",    Status = "Hired",     AppliedDate = DateTime.UtcNow.AddDays(-20) },
            new Candidate { Id = 4, Name = "Suresh Nair",  Email = "suresh@gmail.com",  Phone = "9876543213", Position = "Software Engineer", Status = "Rejected",  AppliedDate = DateTime.UtcNow.AddDays(-15) },
            new Candidate { Id = 5, Name = "Kavita Joshi", Email = "kavita@gmail.com",  Phone = "9876543214", Position = "Software Engineer", Status = "New",       AppliedDate = DateTime.UtcNow.AddDays(-2)  }
        );

        // Interviews
        db.Interviews.AddRange(
            new Interview { Id = 1, CandidateId = 1, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(2),  Type = "Technical", Mode = "Online",    Status = "Scheduled",  MeetingLink = "https://meet.google.com/abc-def-ghi" },
            new Interview { Id = 2, CandidateId = 1, InterviewerId = 2, ScheduledAt = DateTime.UtcNow.AddDays(-3), Type = "HR",        Mode = "Online",    Status = "Completed",  Rating = 4, Feedback = "Great communication skills and confident personality." },
            new Interview { Id = 3, CandidateId = 2, InterviewerId = 3, ScheduledAt = DateTime.UtcNow.AddDays(1),  Type = "Technical", Mode = "In-Person", Status = "Scheduled" },
            new Interview { Id = 4, CandidateId = 3, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(-7), Type = "Final",     Mode = "Online",    Status = "Completed",  Rating = 5, Feedback = "Excellent candidate, strong design sensibility." }
        );

        // Code Interviews
        db.CodeInterviews.AddRange(
            new CodeInterview { Id = 1, CandidateId = 1, Title = "Two Sum Problem",   Language = "javascript", StarterCode = "function twoSum(nums, target) {\n    // Write here\n}", SolutionCode = "function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const c = target - nums[i];\n        if (map.has(c)) return [map.get(c), i];\n        map.set(nums[i], i);\n    }\n};", Description = "Find two indices that add to target.", Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-3) },
            new CodeInterview { Id = 2, CandidateId = 2, Title = "Reverse a String",  Language = "python",     StarterCode = "def reverse_string(s):\n    pass", SolutionCode = "def reverse_string(s):\n    l,r=0,len(s)-1\n    while l<r:\n        s[l],s[r]=s[r],s[l]\n        l+=1;r-=1", Description = "Reverse a string in-place.", Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-1) }
        );

        await db.SaveChangesAsync();

        // ── User Accounts ─────────────────────────────────────────────
        string Hash(string pw) {
            using var sha = SHA256.Create();
            return Convert.ToBase64String(sha.ComputeHash(Encoding.UTF8.GetBytes(pw + "HireTrackSalt")));
        }

        db.Users.AddRange(
            // Admin
            new AppUser { Id = 1, Name = "Paurush Artwani", Email = "admin@hiretrack.com",  PasswordHash = Hash("admin123"),  Role = "Admin",       LinkedId = null },
            // Interviewers
            new AppUser { Id = 2, Name = "Rahul Sharma",    Email = "rahul@company.com",    PasswordHash = Hash("rahul123"),  Role = "Interviewer", LinkedId = 1 },
            new AppUser { Id = 3, Name = "Priya Singh",     Email = "priya@company.com",    PasswordHash = Hash("priya123"),  Role = "Interviewer", LinkedId = 2 },
            new AppUser { Id = 4, Name = "Amit Kumar",      Email = "amit@company.com",     PasswordHash = Hash("amit123"),   Role = "Interviewer", LinkedId = 3 },
            // Candidates
            new AppUser { Id = 5, Name = "Anjali Verma",    Email = "anjali@gmail.com",     PasswordHash = Hash("anjali123"), Role = "Candidate",   LinkedId = 1 },
            new AppUser { Id = 6, Name = "Rohit Gupta",     Email = "rohit@gmail.com",      PasswordHash = Hash("rohit123"),  Role = "Candidate",   LinkedId = 2 },
            new AppUser { Id = 7, Name = "Meera Patel",     Email = "meera@gmail.com",      PasswordHash = Hash("meera123"),  Role = "Candidate",   LinkedId = 3 }
        );

        await db.SaveChangesAsync();
        Console.WriteLine("✅ Seed data + user accounts loaded.");
    }
}

app.UseSwagger();
app.UseSwaggerUI(c => { c.SwaggerEndpoint("/swagger/v1/swagger.json", "InterviewAPI v1"); c.RoutePrefix = "swagger"; });

app.UseCors("AllowAll");
app.MapControllers();

Console.WriteLine("🚀 InterviewAPI  → http://localhost:5000");
Console.WriteLine("📖 Swagger UI    → http://localhost:5000/swagger");
Console.WriteLine("");
Console.WriteLine("Test Accounts:");
Console.WriteLine("  Admin      : admin@hiretrack.com  / admin123");
Console.WriteLine("  Interviewer: rahul@company.com    / rahul123");
Console.WriteLine("  Candidate  : anjali@gmail.com     / anjali123");

app.Run();

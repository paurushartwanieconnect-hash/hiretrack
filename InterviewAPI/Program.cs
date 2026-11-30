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

// ── Database ──────────────────────────────────────────────────────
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

// ── Hash helper — identical to AuthController.HashPassword ────────
static string H(string pw)
{
    using var sha = SHA256.Create();
    return Convert.ToBase64String(sha.ComputeHash(Encoding.UTF8.GetBytes(pw + "HireTrackSalt")));
}

// ── Seed all data ─────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (!db.Users.Any())   // If users don't exist, seed everything fresh
    {
        try
        {
            // Interviewers
            db.Interviewers.AddRange(
                new Interviewer { Id = 1, Name = "Rahul Sharma", Email = "rahul@company.com", Department = "Engineering", Designation = "Senior Engineer" },
                new Interviewer { Id = 2, Name = "Priya Singh",  Email = "priya@company.com", Department = "HR",          Designation = "HR Manager"      },
                new Interviewer { Id = 3, Name = "Amit Kumar",   Email = "amit@company.com",  Department = "Engineering", Designation = "Tech Lead"       }
            );

            // Job Positions
            db.JobPositions.AddRange(
                new JobPosition { Id = 1, Title = "Software Engineer", Department = "Engineering", Description = "Build scalable applications",   Location = "Delhi",     Type = "Full-Time", Openings = 3, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-30) },
                new JobPosition { Id = 2, Title = "Product Manager",   Department = "Product",     Description = "Drive product roadmap",         Location = "Mumbai",    Type = "Full-Time", Openings = 1, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-20) },
                new JobPosition { Id = 3, Title = "UI/UX Designer",    Department = "Design",      Description = "Design beautiful interfaces",   Location = "Bangalore", Type = "Full-Time", Openings = 2, IsActive = true, PostedDate = DateTime.UtcNow.AddDays(-15) }
            );

            // Candidates
            db.Candidates.AddRange(
                new Candidate { Id = 1, Name = "Anjali Verma", Email = "anjali@gmail.com",  Phone = "9876543210", Position = "Software Engineer", Status = "Interview", AppliedDate = DateTime.UtcNow.AddDays(-10) },
                new Candidate { Id = 2, Name = "Rohit Gupta",  Email = "rohit@gmail.com",   Phone = "9876543211", Position = "Product Manager",   Status = "Screening", AppliedDate = DateTime.UtcNow.AddDays(-5)  },
                new Candidate { Id = 3, Name = "Meera Patel",  Email = "meera@gmail.com",   Phone = "9876543212", Position = "UI/UX Designer",    Status = "Hired",     AppliedDate = DateTime.UtcNow.AddDays(-20) },
                new Candidate { Id = 4, Name = "Suresh Nair",  Email = "suresh@gmail.com",  Phone = "9876543213", Position = "Software Engineer", Status = "Rejected",  AppliedDate = DateTime.UtcNow.AddDays(-15) },
                new Candidate { Id = 5, Name = "Kavita Joshi", Email = "kavita@gmail.com",  Phone = "9876543214", Position = "Software Engineer", Status = "New",       AppliedDate = DateTime.UtcNow.AddDays(-2)  }
            );
            await db.SaveChangesAsync(); // Save before interviews (FK dependency)

            // Interviews
            db.Interviews.AddRange(
                new Interview { Id = 1, CandidateId = 1, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(2),  Type = "Technical", Mode = "Online",    Status = "Scheduled", MeetingLink = "https://meet.google.com/abc-def-ghi" },
                new Interview { Id = 2, CandidateId = 1, InterviewerId = 2, ScheduledAt = DateTime.UtcNow.AddDays(-3), Type = "HR",        Mode = "Online",    Status = "Completed", Rating = 4, Feedback = "Great communication skills and confident personality." },
                new Interview { Id = 3, CandidateId = 2, InterviewerId = 3, ScheduledAt = DateTime.UtcNow.AddDays(1),  Type = "Technical", Mode = "In-Person", Status = "Scheduled" },
                new Interview { Id = 4, CandidateId = 3, InterviewerId = 1, ScheduledAt = DateTime.UtcNow.AddDays(-7), Type = "Final",     Mode = "Online",    Status = "Completed", Rating = 5, Feedback = "Excellent candidate, strong design sensibility." }
            );

            // Code Interviews
            db.CodeInterviews.AddRange(
                new CodeInterview { Id = 1, CandidateId = 1, Title = "Two Sum Problem",  Language = "javascript", Description = "Find two indices that add to target.", Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-3), StarterCode = "function twoSum(nums, target) {\n    // Write your solution here\n};\n\nconsole.log(twoSum([2,7,11,15], 9));", SolutionCode = "function twoSum(nums, target) {\n    const map = new Map();\n    for (let i=0;i<nums.length;i++) {\n        const c = target-nums[i];\n        if (map.has(c)) return [map.get(c),i];\n        map.set(nums[i],i);\n    }\n};" },
                new CodeInterview { Id = 2, CandidateId = 2, Title = "Reverse a String", Language = "python",     Description = "Reverse a string in-place.",            Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-1), StarterCode = "def reverse_string(s):\n    # Write your solution here\n    pass\n\nprint(reverse_string(['h','e','l','l','o']))", SolutionCode = "def reverse_string(s):\n    l,r=0,len(s)-1\n    while l<r:\n        s[l],s[r]=s[r],s[l]\n        l+=1;r-=1" }
            );
            await db.SaveChangesAsync();

            // ── User Accounts ──────────────────────────────────────────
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

            Console.WriteLine("✅ All seed data loaded successfully!");
            Console.WriteLine($"   Hash check: H(admin123) = {H("admin123")}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"❌ Seed ERROR: {ex.Message}");
            if (ex.InnerException != null)
                Console.WriteLine($"   Inner: {ex.InnerException.Message}");
        }
    }
    else
    {
        Console.WriteLine($"ℹ️  DB already has {db.Users.Count()} users — skipping seed.");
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

Console.WriteLine("");
Console.WriteLine("╔══════════════════════════════════════════════════╗");
Console.WriteLine("║           HireTrack API  Running ✅              ║");
Console.WriteLine("╠══════════════════════════════════════════════════╣");
Console.WriteLine("║  API  →  http://localhost:5000                   ║");
Console.WriteLine("║  Docs →  http://localhost:5000/swagger           ║");
Console.WriteLine("╠══════════════════════════════════════════════════╣");
Console.WriteLine("║  LOGIN CREDENTIALS:                              ║");
Console.WriteLine("║  Admin:       admin@hiretrack.com / admin123     ║");
Console.WriteLine("║  Interviewer: rahul@company.com   / rahul123     ║");
Console.WriteLine("║  Candidate:   anjali@gmail.com    / anjali123    ║");
Console.WriteLine("╚══════════════════════════════════════════════════╝");
Console.WriteLine("");

app.Run();

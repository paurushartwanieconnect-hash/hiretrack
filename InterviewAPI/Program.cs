using InterviewAPI.Data;
using InterviewAPI.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(opt =>
    {
        opt.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

// Try MySQL; fall back to InMemory if unreachable
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")!;
bool useInMemory = false;

try
{
    // Quick TCP check before registering
    var host = "paurush-db";
    var port = 3306;
    using var tcp = new System.Net.Sockets.TcpClient();
    var task = tcp.ConnectAsync(host, port);
    useInMemory = !task.Wait(1500); // 1.5s timeout
}
catch { useInMemory = true; }

if (useInMemory)
{
    Console.WriteLine("⚠️  MySQL unreachable — using In-Memory database (data resets on restart).");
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

// Seed in-memory DB
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    if (useInMemory && !db.Interviewers.Any())
    {
        db.Interviewers.AddRange(
            new Interviewer { Id = 1, Name = "Rahul Sharma", Email = "rahul@company.com", Department = "Engineering", Designation = "Senior Engineer" },
            new Interviewer { Id = 2, Name = "Priya Singh", Email = "priya@company.com", Department = "HR", Designation = "HR Manager" },
            new Interviewer { Id = 3, Name = "Amit Kumar", Email = "amit@company.com", Department = "Engineering", Designation = "Tech Lead" }
        );
        db.JobPositions.AddRange(
            new JobPosition { Id = 1, Title = "Software Engineer", Department = "Engineering", Description = "Build scalable applications", Location = "Delhi", Type = "Full-Time", Openings = 3 },
            new JobPosition { Id = 2, Title = "Product Manager", Department = "Product", Description = "Drive product roadmap", Location = "Mumbai", Type = "Full-Time", Openings = 1 },
            new JobPosition { Id = 3, Title = "UI/UX Designer", Department = "Design", Description = "Design beautiful interfaces", Location = "Bangalore", Type = "Full-Time", Openings = 2 }
        );
        db.Candidates.AddRange(
            new Candidate { Id = 1, Name = "Anjali Verma", Email = "anjali@gmail.com", Phone = "9876543210", Position = "Software Engineer", Status = "Interview", AppliedDate = DateTime.UtcNow.AddDays(-10) },
            new Candidate { Id = 2, Name = "Rohit Gupta", Email = "rohit@gmail.com", Phone = "9876543211", Position = "Product Manager", Status = "Screening", AppliedDate = DateTime.UtcNow.AddDays(-5) },
            new Candidate { Id = 3, Name = "Meera Patel", Email = "meera@gmail.com", Phone = "9876543212", Position = "UI/UX Designer", Status = "Hired", AppliedDate = DateTime.UtcNow.AddDays(-20) },
            new Candidate { Id = 4, Name = "Suresh Nair", Email = "suresh@gmail.com", Phone = "9876543213", Position = "Software Engineer", Status = "Rejected", AppliedDate = DateTime.UtcNow.AddDays(-15) },
            new Candidate { Id = 5, Name = "Kavita Joshi", Email = "kavita@gmail.com", Phone = "9876543214", Position = "Software Engineer", Status = "New", AppliedDate = DateTime.UtcNow.AddDays(-2) }
        );
        db.CodeInterviews.AddRange(
            new CodeInterview
            {
                Id = 1, CandidateId = 1,
                Title = "Two Sum Problem",
                Description = "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.",
                Language = "javascript",
                StarterCode = "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nfunction twoSum(nums, target) {\n    // Write your solution here\n    \n};\n\n// Test cases\nconsole.log(twoSum([2,7,11,15], 9));  // Expected: [0,1]\nconsole.log(twoSum([3,2,4], 6));       // Expected: [1,2]",
                SolutionCode = "function twoSum(nums, target) {\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n        if (map.has(complement)) return [map.get(complement), i];\n        map.set(nums[i], i);\n    }\n};",
                Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-3)
            },
            new CodeInterview
            {
                Id = 2, CandidateId = 2,
                Title = "Reverse a String",
                Description = "Write a function that reverses a string in-place.",
                Language = "python",
                StarterCode = "def reverse_string(s):\n    # Write your solution here\n    pass\n\ns1 = ['h','e','l','l','o']\nreverse_string(s1)\nprint(s1)",
                SolutionCode = "def reverse_string(s):\n    left, right = 0, len(s) - 1\n    while left < right:\n        s[left], s[right] = s[right], s[left]\n        left += 1\n        right -= 1",
                Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-1)
            }
        );
        await db.SaveChangesAsync();
        Console.WriteLine("✅ Seed data loaded.");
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

Console.WriteLine("🚀 InterviewAPI running → http://localhost:5000");
Console.WriteLine("📖 Swagger UI       → http://localhost:5000/swagger");

app.Run();

namespace InterviewAPI.Models;

public class CodeInterview
{
    public int Id { get; set; }
    public int CandidateId { get; set; }
    public Candidate Candidate { get; set; } = null!;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Language { get; set; } = "javascript";
    public string StarterCode { get; set; } = string.Empty;
    public string? SolutionCode { get; set; }
    public string? CandidateCode { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, InProgress, Completed
    public int? Score { get; set; } // 0-100
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

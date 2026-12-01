namespace InterviewAPI.Models;

public class Interview
{
    public int Id { get; set; }
    public int CandidateId { get; set; }
    public Candidate Candidate { get; set; } = null!;
    public int InterviewerId { get; set; }
    public Interviewer Interviewer { get; set; } = null!;
    public DateTime ScheduledAt { get; set; }
    public string Type { get; set; } = "Technical"; // Technical, HR, Cultural, Final
    public string Mode { get; set; } = "Online"; // Online, In-Person
    public string Status { get; set; } = "Scheduled"; // Scheduled, Completed, Cancelled, No-Show
    public int? Rating { get; set; } // 1-5
    public string? Feedback { get; set; }
    public string? MeetingLink { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

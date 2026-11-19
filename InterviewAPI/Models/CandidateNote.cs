namespace InterviewAPI.Models;

public class CandidateNote
{
    public int Id { get; set; }
    public int CandidateId { get; set; }
    public string Author { get; set; } = "HR Admin";
    public string Content { get; set; } = string.Empty;
    public string Type { get; set; } = "General"; // General, Technical, HR, Follow-up
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

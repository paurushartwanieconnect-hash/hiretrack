namespace InterviewAPI.Models;

public class Candidate
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public string ResumeUrl { get; set; } = string.Empty;
    public DateTime AppliedDate { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "New"; // New, Screening, Interview, Offer, Hired, Rejected
    public ICollection<Interview> Interviews { get; set; } = new List<Interview>();
}

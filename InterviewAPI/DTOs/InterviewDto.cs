namespace InterviewAPI.DTOs;

public class InterviewCreateDto
{
    public int CandidateId { get; set; }
    public int InterviewerId { get; set; }
    public DateTime ScheduledAt { get; set; }
    public string Type { get; set; } = "Technical";
    public string Mode { get; set; } = "Online";
    public string? MeetingLink { get; set; }
}

public class InterviewUpdateDto
{
    public DateTime ScheduledAt { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Mode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int? Rating { get; set; }
    public string? Feedback { get; set; }
    public string? MeetingLink { get; set; }
}

public class InterviewResponseDto
{
    public int Id { get; set; }
    public int CandidateId { get; set; }
    public string CandidateName { get; set; } = string.Empty;
    public string CandidatePosition { get; set; } = string.Empty;
    public int InterviewerId { get; set; }
    public string InterviewerName { get; set; } = string.Empty;
    public string InterviewerDepartment { get; set; } = string.Empty;
    public DateTime ScheduledAt { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Mode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int? Rating { get; set; }
    public string? Feedback { get; set; }
    public string? MeetingLink { get; set; }
    public DateTime CreatedAt { get; set; }
}

namespace InterviewAPI.DTOs;

public class DashboardStatsDto
{
    public int TotalCandidates { get; set; }
    public int TotalInterviews { get; set; }
    public int ScheduledToday { get; set; }
    public int HiredThisMonth { get; set; }
    public int OpenPositions { get; set; }
    public int PendingFeedback { get; set; }
    public Dictionary<string, int> CandidatesByStatus { get; set; } = new();
    public Dictionary<string, int> InterviewsByType { get; set; } = new();
    public List<UpcomingInterviewDto> UpcomingInterviews { get; set; } = new();
    public List<RecentActivityDto> RecentActivities { get; set; } = new();
}

public class UpcomingInterviewDto
{
    public int Id { get; set; }
    public string CandidateName { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public string InterviewerName { get; set; } = string.Empty;
    public DateTime ScheduledAt { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Mode { get; set; } = string.Empty;
}

public class RecentActivityDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public DateTime Time { get; set; }
}

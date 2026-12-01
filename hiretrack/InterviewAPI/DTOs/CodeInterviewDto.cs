namespace InterviewAPI.DTOs;

public class CodeInterviewCreateDto
{
    public int CandidateId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Language { get; set; } = "javascript";
    public string StarterCode { get; set; } = string.Empty;
    public string? SolutionCode { get; set; }
}

public class CodeInterviewUpdateDto
{
    public string? CandidateCode { get; set; }
    public string Status { get; set; } = string.Empty;
    public int? Score { get; set; }
    public string? Notes { get; set; }
}

public class CodeInterviewResponseDto
{
    public int Id { get; set; }
    public int CandidateId { get; set; }
    public string CandidateName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Language { get; set; } = string.Empty;
    public string StarterCode { get; set; } = string.Empty;
    public string? SolutionCode { get; set; }
    public string? CandidateCode { get; set; }
    public string Status { get; set; } = string.Empty;
    public int? Score { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? StartedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

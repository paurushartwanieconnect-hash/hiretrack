namespace InterviewAPI.Models;

public class Interviewer
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<Interview> Interviews { get; set; } = new List<Interview>();
}

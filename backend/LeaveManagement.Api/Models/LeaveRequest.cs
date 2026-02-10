namespace LeaveManagement.Api.Models;

public enum LeaveStatus
{
    UnderProcess,
    Approved,
    Rejected
}

public class LeaveRequest
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public DateOnly PrefixStartDate { get; set; }
    public DateOnly PrefixEndDate { get; set; }
    public DateOnly LeaveStartDate { get; set; }
    public DateOnly LeaveEndDate { get; set; }
    public DateOnly SuffixStartDate { get; set; }
    public DateOnly SuffixEndDate { get; set; }
    public int TotalDays { get; set; }
    public string LeaveType { get; set; } = "LAP";
    public LeaveStatus Status { get; set; } = LeaveStatus.UnderProcess;
    public DateTime AppliedOnUtc { get; set; } = DateTime.UtcNow;
    public int? ApprovedBy { get; set; }
    public DateTime? DecisionOnUtc { get; set; }
    public string? Remarks { get; set; }
}

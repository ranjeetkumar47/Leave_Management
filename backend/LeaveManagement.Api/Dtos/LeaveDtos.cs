using LeaveManagement.Api.Models;

namespace LeaveManagement.Api.Dtos;

public record EntitlementDto(int EmployeeId, int EntitledDays, int UnderProcessDays, int ApprovedDays, int ResidualDays);

public record LeaveApplicationRequest(
    int EmployeeId,
    string LeaveType,
    DateOnly PrefixStartDate,
    DateOnly PrefixEndDate,
    DateOnly LeaveStartDate,
    DateOnly LeaveEndDate,
    DateOnly SuffixStartDate,
    DateOnly SuffixEndDate,
    string? Remarks);

public record LeaveDecisionRequest(int ApproverId, bool IsApproved, string? Remarks);

public record LeaveRequestResponse(
    int Id,
    int EmployeeId,
    string LeaveType,
    string Prefix,
    string LeaveDuration,
    string Suffix,
    int TotalDays,
    LeaveStatus Status,
    string AppliedOn,
    string? DecisionOn,
    string? Remarks);

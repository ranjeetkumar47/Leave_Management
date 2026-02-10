using LeaveManagement.Api.Data;
using LeaveManagement.Api.Dtos;
using LeaveManagement.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LeaveManagement.Api.Services;

public interface ILeaveWorkflowService
{
    Task<EntitlementDto> GetEntitlementAsync(int employeeId);
    Task<(bool IsValid, string Message)> ValidateApplicationAsync(LeaveApplicationRequest request);
    Task<LeaveRequest> ApplyAsync(LeaveApplicationRequest request);
    Task<IReadOnlyList<LeaveRequest>> GetApplicantRequestsAsync(int employeeId, LeaveStatus? status);
    Task<IReadOnlyList<LeaveRequest>> GetApproverRequestsAsync(LeaveStatus? status);
    Task<(bool Found, LeaveRequest? Request, string Message)> DecideAsync(int leaveId, LeaveDecisionRequest request);
}

public class LeaveWorkflowService(
    LeaveDbContext db,
    IEntitlementClient entitlementClient,
    IExternalPushClient externalPushClient) : ILeaveWorkflowService
{
    public async Task<EntitlementDto> GetEntitlementAsync(int employeeId)
    {
        var entitled = await entitlementClient.GetEntitledDaysAsync(employeeId);
        var underProcess = await db.LeaveRequests
            .Where(x => x.EmployeeId == employeeId && x.Status == LeaveStatus.UnderProcess)
            .SumAsync(x => x.TotalDays);
        var approved = await db.LeaveRequests
            .Where(x => x.EmployeeId == employeeId && x.Status == LeaveStatus.Approved)
            .SumAsync(x => x.TotalDays);
        var residual = entitled - underProcess - approved;
        return new EntitlementDto(employeeId, entitled, underProcess, approved, residual);
    }

    public async Task<(bool IsValid, string Message)> ValidateApplicationAsync(LeaveApplicationRequest request)
    {
        var entitlement = await GetEntitlementAsync(request.EmployeeId);
        if (entitlement.EntitledDays > 315)
        {
            return (false, "Leave entitlement cannot exceed 315 days.");
        }

        if (!IsContinuous(request))
        {
            return (false, "Prefix, leave duration, and suffix must be continuous.");
        }

        var totalDays = GetTotalDays(request);
        if (totalDays > entitlement.ResidualDays)
        {
            return (false, "Requested days exceed residual available leave.");
        }

        return (true, "Validation successful.");
    }

    public async Task<LeaveRequest> ApplyAsync(LeaveApplicationRequest request)
    {
        var leave = new LeaveRequest
        {
            EmployeeId = request.EmployeeId,
            LeaveType = string.IsNullOrWhiteSpace(request.LeaveType) ? "LAP" : request.LeaveType,
            PrefixStartDate = request.PrefixStartDate,
            PrefixEndDate = request.PrefixEndDate,
            LeaveStartDate = request.LeaveStartDate,
            LeaveEndDate = request.LeaveEndDate,
            SuffixStartDate = request.SuffixStartDate,
            SuffixEndDate = request.SuffixEndDate,
            TotalDays = GetTotalDays(request),
            Remarks = request.Remarks,
            Status = LeaveStatus.UnderProcess
        };

        db.LeaveRequests.Add(leave);
        await db.SaveChangesAsync();
        return leave;
    }

    public async Task<IReadOnlyList<LeaveRequest>> GetApplicantRequestsAsync(int employeeId, LeaveStatus? status)
    {
        var query = db.LeaveRequests.Where(x => x.EmployeeId == employeeId);
        if (status.HasValue)
        {
            query = query.Where(x => x.Status == status.Value);
        }

        return await query.OrderByDescending(x => x.AppliedOnUtc).ToListAsync();
    }

    public async Task<IReadOnlyList<LeaveRequest>> GetApproverRequestsAsync(LeaveStatus? status)
    {
        var query = db.LeaveRequests.AsQueryable();
        if (status.HasValue)
        {
            query = query.Where(x => x.Status == status.Value);
        }

        return await query.OrderByDescending(x => x.AppliedOnUtc).ToListAsync();
    }

    public async Task<(bool Found, LeaveRequest? Request, string Message)> DecideAsync(int leaveId, LeaveDecisionRequest request)
    {
        var leave = await db.LeaveRequests.FirstOrDefaultAsync(x => x.Id == leaveId);
        if (leave is null)
        {
            return (false, null, "Leave request not found.");
        }

        leave.Status = request.IsApproved ? LeaveStatus.Approved : LeaveStatus.Rejected;
        leave.ApprovedBy = request.ApproverId;
        leave.DecisionOnUtc = DateTime.UtcNow;
        leave.Remarks = request.Remarks;

        await db.SaveChangesAsync();

        if (request.IsApproved)
        {
            await externalPushClient.PushApprovedLeaveAsync(leave);
        }

        return (true, leave, "Decision recorded.");
    }

    private static bool IsContinuous(LeaveApplicationRequest r)
    {
        var expectedLeaveStart = r.PrefixEndDate.AddDays(1);
        var expectedSuffixStart = r.LeaveEndDate.AddDays(1);
        return expectedLeaveStart == r.LeaveStartDate && expectedSuffixStart == r.SuffixStartDate;
    }

    private static int GetTotalDays(LeaveApplicationRequest r)
    {
        var prefixDays = r.PrefixEndDate.DayNumber - r.PrefixStartDate.DayNumber + 1;
        var leaveDays = r.LeaveEndDate.DayNumber - r.LeaveStartDate.DayNumber + 1;
        var suffixDays = r.SuffixEndDate.DayNumber - r.SuffixStartDate.DayNumber + 1;
        return prefixDays + leaveDays + suffixDays;
    }
}

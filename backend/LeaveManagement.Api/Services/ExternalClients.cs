using LeaveManagement.Api.Models;

namespace LeaveManagement.Api.Services;

public interface IEntitlementClient
{
    Task<int> GetEntitledDaysAsync(int employeeId);
}

public interface IExternalPushClient
{
    Task PushApprovedLeaveAsync(LeaveRequest request);
}

public class MockEntitlementClient : IEntitlementClient
{
    public Task<int> GetEntitledDaysAsync(int employeeId)
    {
        _ = employeeId;
        return Task.FromResult(300);
    }
}

public class MockExternalPushClient(ILogger<MockExternalPushClient> logger) : IExternalPushClient
{
    public Task PushApprovedLeaveAsync(LeaveRequest request)
    {
        logger.LogInformation(
            "Pushing approved leave to external API. Employee: {EmployeeId}, LeaveId: {LeaveId}, Period: {Start} - {End}, Type: {Type}",
            request.EmployeeId,
            request.Id,
            request.LeaveStartDate,
            request.LeaveEndDate,
            request.LeaveType);
        return Task.CompletedTask;
    }
}

using LeaveManagement.Api.Dtos;
using LeaveManagement.Api.Models;
using LeaveManagement.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace LeaveManagement.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LeaveController(ILeaveWorkflowService workflowService) : ControllerBase
{
    [HttpGet("entitlement/{employeeId:int}")]
    public async Task<ActionResult<EntitlementDto>> GetEntitlement(int employeeId)
    {
        var dto = await workflowService.GetEntitlementAsync(employeeId);
        return Ok(dto);
    }

    [HttpPost("apply")]
    public async Task<ActionResult<LeaveRequestResponse>> Apply([FromBody] LeaveApplicationRequest request)
    {
        var validation = await workflowService.ValidateApplicationAsync(request);
        if (!validation.IsValid)
        {
            return BadRequest(validation.Message);
        }

        var leave = await workflowService.ApplyAsync(request);
        return Ok(ToResponse(leave));
    }

    [HttpGet("applicant/{employeeId:int}")]
    public async Task<ActionResult<IReadOnlyList<LeaveRequestResponse>>> ApplicantRequests(
        int employeeId,
        [FromQuery] LeaveStatus? status)
    {
        var requests = await workflowService.GetApplicantRequestsAsync(employeeId, status);
        return Ok(requests.Select(ToResponse));
    }

    [HttpGet("approver")]
    public async Task<ActionResult<IReadOnlyList<LeaveRequestResponse>>> ApproverRequests([FromQuery] LeaveStatus? status)
    {
        var requests = await workflowService.GetApproverRequestsAsync(status);
        return Ok(requests.Select(ToResponse));
    }

    [HttpPut("{leaveId:int}/decision")]
    public async Task<ActionResult<LeaveRequestResponse>> Decide(int leaveId, [FromBody] LeaveDecisionRequest request)
    {
        var result = await workflowService.DecideAsync(leaveId, request);
        if (!result.Found)
        {
            return NotFound(result.Message);
        }

        return Ok(ToResponse(result.Request!));
    }

    private static LeaveRequestResponse ToResponse(LeaveRequest leave)
    {
        var prefix = $"{FormatDate(leave.PrefixStartDate)} - {FormatDate(leave.PrefixEndDate)}";
        var duration = $"{FormatDate(leave.LeaveStartDate)} - {FormatDate(leave.LeaveEndDate)}";
        var suffix = $"{FormatDate(leave.SuffixStartDate)} - {FormatDate(leave.SuffixEndDate)}";

        return new LeaveRequestResponse(
            leave.Id,
            leave.EmployeeId,
            leave.LeaveType,
            prefix,
            duration,
            suffix,
            leave.TotalDays,
            leave.Status,
            leave.AppliedOnUtc.ToString("dd MMM yyyy"),
            leave.DecisionOnUtc?.ToString("dd MMM yyyy"),
            leave.Remarks);
    }

    private static string FormatDate(DateOnly date) => date.ToString("dd MMM yyyy");
}

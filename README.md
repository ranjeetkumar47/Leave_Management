# Leave Management (LAP)

This repository contains a full-stack starter for a Leave on Average Pay (LAP) workflow:

- `frontend/`: React application for applicant and approver windows.
- `backend/LeaveManagement.Api/`: ASP.NET Core Web API with SQL Server via EF Core.

## Business flow implemented

1. Fetch leave entitlement from a third-party API abstraction (`IEntitlementClient`).
2. Applicant selects leave duration + prefix + suffix from calendar-based date fields.
3. Applicant submits leave request.
4. Approver approves/rejects leave.
5. On approval, leave type and period are pushed to external API abstraction (`IExternalPushClient`).

## Checks covered

- Entitlement must be `<= 315`.
- Prefix, leave duration, suffix must be continuous (`prefixEnd + 1 = leaveStart`, `leaveEnd + 1 = suffixStart`).
- Applicant window has separate sections for application, under process, approved.
- Approver window has separate sections for requests received and approved/rejected.
- Date format used in API response: `dd MMM yyyy`.
- Applicant window shows residual leave after subtracting under-process + approved days.

## Run (when dependencies are available)

### Backend

```bash
cd backend/LeaveManagement.Api
# Requires .NET SDK 6+
dotnet restore
dotnet run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Notes

- In this environment, external integrations are mocked with in-process implementations.
- Replace `MockEntitlementClient` and `MockExternalPushClient` with real API clients.

## Current frontend mode

- API calls are mocked in `frontend/src/api/leaveApi.js` for local testing.
- Default route (`/`) is a **Test Page** that validates leave data and prints results to browser console without calling backend APIs.

const mockEntitlement = {
  employeeId: 1001,
  entitledDays: 300,
  underProcessDays: 12,
  approvedDays: 45,
  residualDays: 243
};

const mockRequests = [
  {
    id: 1,
    employeeId: 1001,
    leaveType: "LAP",
    prefix: "01 Feb 2026 - 02 Feb 2026",
    leaveDuration: "03 Feb 2026 - 05 Feb 2026",
    suffix: "06 Feb 2026 - 07 Feb 2026",
    status: "UnderProcess"
  }
];

function logMockCall(name, payload) {
  // eslint-disable-next-line no-console
  console.log(`[MOCK API] ${name}`, payload ?? "");
}

export async function getEntitlement(employeeId) {
  logMockCall("getEntitlement", { employeeId });
  return { ...mockEntitlement, employeeId };
}

export async function applyLeave(payload) {
  logMockCall("applyLeave", payload);
  return {
    id: Date.now(),
    employeeId: payload.employeeId,
    leaveType: payload.leaveType,
    prefix: `${payload.prefixStartDate} - ${payload.prefixEndDate}`,
    leaveDuration: `${payload.leaveStartDate} - ${payload.leaveEndDate}`,
    suffix: `${payload.suffixStartDate} - ${payload.suffixEndDate}`,
    status: "UnderProcess"
  };
}

export async function getApplicantRequests(employeeId, status) {
  logMockCall("getApplicantRequests", { employeeId, status });
  if (!status) return mockRequests;
  return mockRequests.filter((item) => item.status === status);
}

export async function getApproverRequests(status) {
  logMockCall("getApproverRequests", { status });
  if (!status) return mockRequests;
  return mockRequests.filter((item) => item.status === status);
}

export async function decideLeave(id, data) {
  logMockCall("decideLeave", { id, data });
  return { ...mockRequests[0], id, status: data.isApproved ? "Approved" : "Rejected" };
}

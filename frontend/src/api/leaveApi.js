const API_BASE = "http://localhost:5000/api/leave";

export async function getEntitlement(employeeId) {
  const response = await fetch(`${API_BASE}/entitlement/${employeeId}`);
  if (!response.ok) throw new Error("Failed to fetch entitlement");
  return response.json();
}

export async function applyLeave(payload) {
  const response = await fetch(`${API_BASE}/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export async function getApplicantRequests(employeeId, status) {
  const query = status ? `?status=${status}` : "";
  const response = await fetch(`${API_BASE}/applicant/${employeeId}${query}`);
  if (!response.ok) throw new Error("Failed to fetch applicant requests");
  return response.json();
}

export async function getApproverRequests(status) {
  const query = status ? `?status=${status}` : "";
  const response = await fetch(`${API_BASE}/approver${query}`);
  if (!response.ok) throw new Error("Failed to fetch approver requests");
  return response.json();
}

export async function decideLeave(id, data) {
  const response = await fetch(`${API_BASE}/${id}/decision`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

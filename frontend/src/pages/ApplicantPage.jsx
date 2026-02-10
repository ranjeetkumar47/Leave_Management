import { useEffect, useMemo, useState } from "react";
import { applyLeave, getApplicantRequests, getEntitlement } from "../api/leaveApi";

const employeeId = 1001;

const initialForm = {
  leaveType: "LAP",
  prefixStartDate: "",
  prefixEndDate: "",
  leaveStartDate: "",
  leaveEndDate: "",
  suffixStartDate: "",
  suffixEndDate: "",
  remarks: ""
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export default function ApplicantPage() {
  const [entitlement, setEntitlement] = useState();
  const [form, setForm] = useState(initialForm);
  const [all, setAll] = useState([]);
  const [underProcess, setUnderProcess] = useState([]);
  const [approved, setApproved] = useState([]);
  const [message, setMessage] = useState("");

  const residual = useMemo(() => entitlement?.residualDays ?? 0, [entitlement]);

  const load = async () => {
    setEntitlement(await getEntitlement(employeeId));
    setAll(await getApplicantRequests(employeeId));
    setUnderProcess(await getApplicantRequests(employeeId, "UnderProcess"));
    setApproved(await getApplicantRequests(employeeId, "Approved"));
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await applyLeave({ employeeId, ...form });
      setMessage("Leave application submitted successfully.");
      setForm(initialForm);
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div>
      <h2>Applicant Window</h2>
      <div className="card">
        <h3>Leave Application</h3>
        <p>Entitled: {entitlement?.entitledDays ?? "-"} days (must be ≤ 315)</p>
        <p>Residual (Under Process + Approved deducted): {residual} days</p>
        <form onSubmit={onSubmit} className="grid">
          {Object.entries(form).map(([key, value]) => (
            <label key={key}>
              {key}
              <input
                type={key.toLowerCase().includes("date") ? "date" : "text"}
                value={value}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                required={key !== "remarks"}
              />
            </label>
          ))}
          <button type="submit">Apply Leave</button>
        </form>
        <p>{message}</p>
      </div>

      <section className="card">
        <h3>Under Process</h3>
        <RequestTable data={underProcess} />
      </section>

      <section className="card">
        <h3>Approved</h3>
        <RequestTable data={approved} />
      </section>

      <section className="card">
        <h3>All Requests</h3>
        <RequestTable data={all} />
      </section>

      <p>Date format: dd mmm yyyy (example: {formatDate("2026-02-10")})</p>
    </div>
  );
}

function RequestTable({ data }) {
  return (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>Type</th>
          <th>Prefix</th>
          <th>Leave Duration</th>
          <th>Suffix</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item) => (
          <tr key={item.id}>
            <td>{item.id}</td>
            <td>{item.leaveType}</td>
            <td>{item.prefix}</td>
            <td>{item.leaveDuration}</td>
            <td>{item.suffix}</td>
            <td>{item.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

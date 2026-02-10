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

const toDate = (value) => (value ? new Date(`${value}T00:00:00`) : null);

const formatDate = (dateString) => {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const addDays = (date, days) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

const isSameDate = (left, right) => left.toDateString() === right.toDateString();

const inclusiveDays = (start, end) => {
  const millisInDay = 24 * 60 * 60 * 1000;
  return Math.floor((end - start) / millisInDay) + 1;
};

function validateApplication(form, entitlement) {
  const errors = [];
  const requiredDateFields = [
    "prefixStartDate",
    "prefixEndDate",
    "leaveStartDate",
    "leaveEndDate",
    "suffixStartDate",
    "suffixEndDate"
  ];

  requiredDateFields.forEach((field) => {
    if (!form[field]) {
      errors.push(`${field} is required.`);
    }
  });

  if (errors.length > 0) {
    return { errors, totalDays: 0 };
  }

  if (!entitlement) {
    errors.push("Entitlement could not be loaded. Please retry.");
    return { errors, totalDays: 0 };
  }

  if (entitlement.entitledDays > 315) {
    errors.push("Leave entitlement cannot exceed 315 days.");
  }

  const prefixStart = toDate(form.prefixStartDate);
  const prefixEnd = toDate(form.prefixEndDate);
  const leaveStart = toDate(form.leaveStartDate);
  const leaveEnd = toDate(form.leaveEndDate);
  const suffixStart = toDate(form.suffixStartDate);
  const suffixEnd = toDate(form.suffixEndDate);

  if (prefixStart > prefixEnd) {
    errors.push("Prefix start date cannot be after prefix end date.");
  }

  if (leaveStart > leaveEnd) {
    errors.push("Leave start date cannot be after leave end date.");
  }

  if (suffixStart > suffixEnd) {
    errors.push("Suffix start date cannot be after suffix end date.");
  }

  if (!isSameDate(addDays(prefixEnd, 1), leaveStart)) {
    errors.push("Prefix end date + 1 day must be the leave start date.");
  }

  if (!isSameDate(addDays(leaveEnd, 1), suffixStart)) {
    errors.push("Leave end date + 1 day must be the suffix start date.");
  }

  const totalDays =
    inclusiveDays(prefixStart, prefixEnd) +
    inclusiveDays(leaveStart, leaveEnd) +
    inclusiveDays(suffixStart, suffixEnd);

  if (totalDays > entitlement.residualDays) {
    errors.push(`Requested days (${totalDays}) exceed residual leave (${entitlement.residualDays}).`);
  }

  return { errors, totalDays };
}

export default function ApplicantPage() {
  const [entitlement, setEntitlement] = useState();
  const [form, setForm] = useState(initialForm);
  const [all, setAll] = useState([]);
  const [underProcess, setUnderProcess] = useState([]);
  const [approved, setApproved] = useState([]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState([]);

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

  const onInputChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors([]);
    setMessage("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const validation = validateApplication(form, entitlement);

    if (validation.errors.length > 0) {
      setErrors(validation.errors);
      setMessage("Please fix the validation errors below.");
      return;
    }

    try {
      await applyLeave({ employeeId, ...form });
      setMessage("Leave application submitted successfully.");
      setErrors([]);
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
                onChange={(e) => onInputChange(key, e.target.value)}
                required={key !== "remarks"}
              />
            </label>
          ))}
          <button type="submit">Apply Leave</button>
        </form>

        {errors.length > 0 && (
          <div className="error-box">
            <strong>Validation errors</strong>
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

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

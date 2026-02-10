import { useState } from "react";

const initialForm = {
  employeeId: "1001",
  leaveType: "LAP",
  prefixStartDate: "",
  prefixEndDate: "",
  leaveStartDate: "",
  leaveEndDate: "",
  suffixStartDate: "",
  suffixEndDate: ""
};

const mockEntitlement = {
  entitledDays: 300,
  residualDays: 120
};

const toDate = (value) => new Date(`${value}T00:00:00`);
const addDays = (date, days) => {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
};

function getTotalDays(form) {
  const dayMs = 24 * 60 * 60 * 1000;
  const segments = [
    [toDate(form.prefixStartDate), toDate(form.prefixEndDate)],
    [toDate(form.leaveStartDate), toDate(form.leaveEndDate)],
    [toDate(form.suffixStartDate), toDate(form.suffixEndDate)]
  ];

  return segments.reduce((sum, [start, end]) => sum + Math.floor((end - start) / dayMs) + 1, 0);
}

function validate(form) {
  const errors = [];
  const required = [
    "prefixStartDate",
    "prefixEndDate",
    "leaveStartDate",
    "leaveEndDate",
    "suffixStartDate",
    "suffixEndDate"
  ];

  required.forEach((field) => {
    if (!form[field]) {
      errors.push(`${field} is required`);
    }
  });

  if (errors.length > 0) {
    return { errors, totalDays: 0 };
  }

  const prefixStart = toDate(form.prefixStartDate);
  const prefixEnd = toDate(form.prefixEndDate);
  const leaveStart = toDate(form.leaveStartDate);
  const leaveEnd = toDate(form.leaveEndDate);
  const suffixStart = toDate(form.suffixStartDate);
  const suffixEnd = toDate(form.suffixEndDate);

  if (mockEntitlement.entitledDays > 315) {
    errors.push("entitlement must be <= 315");
  }

  if (prefixStart > prefixEnd || leaveStart > leaveEnd || suffixStart > suffixEnd) {
    errors.push("start date cannot be after end date");
  }

  if (addDays(prefixEnd, 1).toDateString() !== leaveStart.toDateString()) {
    errors.push("prefix and leave duration must be continuous");
  }

  if (addDays(leaveEnd, 1).toDateString() !== suffixStart.toDateString()) {
    errors.push("leave duration and suffix must be continuous");
  }

  const totalDays = getTotalDays(form);
  if (totalDays > mockEntitlement.residualDays) {
    errors.push(`total requested days (${totalDays}) exceed residual (${mockEntitlement.residualDays})`);
  }

  return { errors, totalDays };
}

export default function TestPage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState([]);

  const onSubmit = (event) => {
    event.preventDefault();
    const result = validate(form);
    setErrors(result.errors);

    // eslint-disable-next-line no-console
    console.log("[TEST PAGE] validation result", {
      input: form,
      errors: result.errors,
      totalDays: result.totalDays
    });
  };

  return (
    <div className="card">
      <h2>Test Page (No API Calls)</h2>
      <p>Use this page to test leave continuity and entitlement checks. Results are printed in browser console.</p>
      <form className="grid" onSubmit={onSubmit}>
        {Object.entries(form).map(([key, value]) => (
          <label key={key}>
            {key}
            <input
              type={key.toLowerCase().includes("date") ? "date" : "text"}
              value={value}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
            />
          </label>
        ))}
        <button type="submit">Run Validation Test</button>
      </form>

      {errors.length > 0 && (
        <div className="error-box">
          <strong>Validation Errors</strong>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

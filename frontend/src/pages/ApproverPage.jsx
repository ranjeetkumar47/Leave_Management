import { useEffect, useState } from "react";
import { decideLeave, getApproverRequests } from "../api/leaveApi";

export default function ApproverPage() {
  const [received, setReceived] = useState([]);
  const [closed, setClosed] = useState([]);
  const [message, setMessage] = useState("");

  const load = async () => {
    setReceived(await getApproverRequests("UnderProcess"));
    const approved = await getApproverRequests("Approved");
    const rejected = await getApproverRequests("Rejected");
    setClosed([...approved, ...rejected]);
  };

  useEffect(() => {
    load();
  }, []);

  const action = async (id, isApproved) => {
    try {
      await decideLeave(id, {
        approverId: 7001,
        isApproved,
        remarks: isApproved ? "Approved" : "Rejected"
      });
      setMessage(`Request ${id} ${isApproved ? "approved" : "rejected"}.`);
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div>
      <h2>Approver Window</h2>
      <section className="card">
        <h3>Leave Requests Received</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee</th>
              <th>Period</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {received.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.employeeId}</td>
                <td>{item.leaveDuration}</td>
                <td>
                  <button onClick={() => action(item.id, true)}>Approve</button>
                  <button onClick={() => action(item.id, false)}>Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h3>Approved / Rejected</h3>
        <ul>
          {closed.map((item) => (
            <li key={item.id}>#{item.id} - {item.status} ({item.leaveDuration})</li>
          ))}
        </ul>
      </section>
      <p>{message}</p>
    </div>
  );
}

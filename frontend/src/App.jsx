import { Link, Route, Routes } from "react-router-dom";
import ApplicantPage from "./pages/ApplicantPage";
import ApproverPage from "./pages/ApproverPage";

export default function App() {
  return (
    <div className="app-shell">
      <header>
        <h1>Leave Management (LAP)</h1>
        <nav>
          <Link to="/">Applicant</Link>
          <Link to="/approver">Approver</Link>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<ApplicantPage />} />
        <Route path="/approver" element={<ApproverPage />} />
      </Routes>
    </div>
  );
}

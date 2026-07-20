import "./Attendance.css";
import { Link } from "react-router-dom";

function Attendance() {
  return (
    <div className="attendance-page">
      <Link to="/student" className="back-btn">
        ? Back to Dashboard
      </Link>

      <h1>Attendance</h1>

      <div className="attendance-card">
        <h2>Overall Attendance</h2>
        <h1>87%</h1>
      </div>

      <table className="attendance-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Attendance</th>
          </tr>
        </thead>

        <tbody>
          <tr><td>Mathematics</td><td>92%</td></tr>
          <tr><td>Physics</td><td>85%</td></tr>
          <tr><td>Chemistry</td><td>81%</td></tr>
          <tr><td>Biology</td><td>90%</td></tr>
        </tbody>
      </table>
    </div>
  );
}

export default Attendance;

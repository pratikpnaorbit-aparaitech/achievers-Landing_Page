import { useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaChartLine,
  FaClipboardCheck,
  FaMoneyBillWave,
  FaBell,
  FaSignOutAlt
} from "react-icons/fa";

import "./StudentDashboard.css";

function StudentDashboard() {

  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="dashboard-page">

      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <h2>Achievers</h2>
          <p>Academy</p>
        </div>

        <nav className="sidebar-menu">
          <button className="active">
            <FaChartLine />
            Dashboard
          </button>

          <button onClick={() => navigate("/my-courses")}>
            <FaBookOpen />
            My Courses
          </button>

          <button onClick={() => navigate("/attendance")}>
            <FaClipboardCheck />
            Attendance
          </button>

          <button>
            <FaMoneyBillWave />
            Fee Status
          </button>
        </nav>

        <button className="logout-button" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </aside>

      <main className="dashboard-content">

        <header className="dashboard-header">
          <div>
            <p className="welcome-text">Welcome back</p>
            <h1>Student Dashboard</h1>
          </div>

          <button className="notification-button">
            <FaBell />
          </button>
        </header>

        <section className="welcome-card">
          <div>
            <p>Achievers Academy</p>
            <h2>Hello, Student ðŸ‘‹</h2>
            <span>
              Continue learning and track your academic progress.
            </span>
          </div>
        </section>

        <section className="dashboard-stats">

          <div className="stat-card">
            <FaBookOpen />
            <div>
              <p>My Courses</p>
              <h3>5</h3>
            </div>
          </div>

          <div className="stat-card">
            <FaClipboardCheck />
            <div>
              <p>Attendance</p>
              <h3>92%</h3>
            </div>
          </div>

          <div className="stat-card">
            <FaChartLine />
            <div>
              <p>Average Score</p>
              <h3>88%</h3>
            </div>
          </div>

          <div className="stat-card">
            <FaMoneyBillWave />
            <div>
              <p>Fee Status</p>
              <h3>Paid</h3>
            </div>
          </div>

        </section>

        <section className="dashboard-bottom">

          <div className="dashboard-panel">
            <h3>Upcoming Classes</h3>

            <div className="class-item">
              <div>
                <strong>Mathematics</strong>
                <p>Trigonometry Revision</p>
              </div>
              <span>10:00 AM</span>
            </div>

            <div className="class-item">
              <div>
                <strong>Physics</strong>
                <p>Current Electricity</p>
              </div>
              <span>12:30 PM</span>
            </div>

            <div className="class-item">
              <div>
                <strong>Chemistry</strong>
                <p>Organic Chemistry</p>
              </div>
              <span>3:00 PM</span>
            </div>
          </div>

          <div className="dashboard-panel">
            <h3>Recent Notices</h3>

            <div className="notice-item">
              <strong>Weekly Test</strong>
              <p>Weekly test will be conducted on Saturday.</p>
            </div>

            <div className="notice-item">
              <strong>New Study Material</strong>
              <p>Physics notes have been uploaded.</p>
            </div>

            <div className="notice-item">
              <strong>Parent Meeting</strong>
              <p>Parent meeting is scheduled for Sunday.</p>
            </div>
          </div>

        </section>

      </main>

    </div>
  );
}
export default StudentDashboard;









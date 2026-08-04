import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const menuItems = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Students", icon: "🎓" },
    { name: "Faculty", icon: "👨‍🏫" },
    { name: "Courses", icon: "📚" },
    { name: "Attendance", icon: "📅" },
    { name: "Fees", icon: "₹" },
    { name: "Results", icon: "📊" },
    { name: "Assignments", icon: "📝" },
    { name: "Notices", icon: "📢" },
    { name: "Reports", icon: "📄" },
    { name: "Settings", icon: "⚙" },
  ];

  const recentStudents = [
    {
      id: 1,
      name: "Aarav Sharma",
      course: "JEE Foundation",
      batch: "Morning",
      date: "30 July 2026",
      status: "Active",
    },
    {
      id: 2,
      name: "Sneha Patil",
      course: "NEET Preparation",
      batch: "Evening",
      date: "29 July 2026",
      status: "Active",
    },
    {
      id: 3,
      name: "Rohan Jadhav",
      course: "MHT-CET",
      batch: "Weekend",
      date: "28 July 2026",
      status: "Pending",
    },
    {
      id: 4,
      name: "Ananya Kulkarni",
      course: "Science Academy",
      batch: "Morning",
      date: "27 July 2026",
      status: "Active",
    },
  ];

  const notices = [
    {
      title: "Faculty Meeting",
      description: "Faculty meeting is scheduled today at 4:00 PM.",
      time: "Today",
    },
    {
      title: "Weekly Test",
      description: "Weekly student test will be conducted on Saturday.",
      time: "1 day ago",
    },
    {
      title: "New Admissions",
      description: "New admission forms are available for all courses.",
      time: "2 days ago",
    },
  ];

  const pendingFees = [
    {
      name: "Aarav Sharma",
      course: "JEE Foundation",
      amount: "₹12,000",
      dueDate: "05 Aug 2026",
    },
    {
      name: "Rohan Jadhav",
      course: "MHT-CET",
      amount: "₹8,500",
      dueDate: "08 Aug 2026",
    },
    {
      name: "Priya More",
      course: "NEET Preparation",
      amount: "₹15,000",
      dueDate: "10 Aug 2026",
    },
  ];

  const handleMenuClick = (menuName) => {
    setActiveMenu(menuName);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/login");
  };

  return (
    <div className="admin-dashboard">
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-logo">A</div>

          <div>
            <h2>Achievers</h2>
            <p>Academy ERP</p>
          </div>

          <button
            type="button"
            className="sidebar-close-button"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => (
            <button
              type="button"
              key={item.name}
              className={activeMenu === item.name ? "active-menu" : ""}
              onClick={() => handleMenuClick(item.name)}
            >
              <span className="menu-icon">{item.icon}</span>
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          <span>↪</span>
          Logout
        </button>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>

            <div>
              <p>Welcome back, Admin</p>
              <h1>{activeMenu}</h1>
            </div>
          </div>

          <div className="admin-header-right">
            <button type="button" className="notification-button">
              🔔
              <span />
            </button>

            <div className="admin-profile">
              <div className="admin-avatar">A</div>

              <div className="admin-profile-text">
                <strong>Administrator</strong>
                <small>Super Admin</small>
              </div>
            </div>
          </div>
        </header>

        <section className="admin-welcome-card">
          <div>
            <p>Achievers Academy ERP</p>
            <h2>Academy Management Dashboard</h2>
            <span>
              Manage students, faculty, courses, attendance, fees and reports
              from one place.
            </span>
          </div>

          <button type="button" className="add-student-button">
            + Add New Student
          </button>
        </section>

        <section className="admin-stats-grid">
          <article className="admin-stat-card">
            <div className="stat-icon students-stat">🎓</div>

            <div>
              <p>Total Students</p>
              <h3>1,250</h3>
              <span className="stat-positive">↑ 8.5% this month</span>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="stat-icon faculty-stat">👨‍🏫</div>

            <div>
              <p>Total Faculty</p>
              <h3>42</h3>
              <span className="stat-positive">↑ 3 new faculty</span>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="stat-icon courses-stat">📚</div>

            <div>
              <p>Total Courses</p>
              <h3>18</h3>
              <span className="stat-neutral">12 active batches</span>
            </div>
          </article>

          <article className="admin-stat-card">
            <div className="stat-icon fees-stat">₹</div>

            <div>
              <p>Pending Fees</p>
              <h3>₹3,25,000</h3>
              <span className="stat-negative">68 students pending</span>
            </div>
          </article>
        </section>

        <section className="admin-overview-grid">
          <article className="admin-card attendance-card">
            <div className="admin-card-heading">
              <div>
                <p>Attendance Overview</p>
                <h3>Today&apos;s Attendance</h3>
              </div>

              <span>📅</span>
            </div>

            <div className="attendance-content">
              <div className="attendance-circle">
                <div>
                  <strong>91%</strong>
                  <span>Present</span>
                </div>
              </div>

              <div className="attendance-details">
                <div>
                  <span className="attendance-dot present-dot" />
                  <p>Present</p>
                  <strong>1,137</strong>
                </div>

                <div>
                  <span className="attendance-dot absent-dot" />
                  <p>Absent</p>
                  <strong>113</strong>
                </div>

                <div>
                  <span className="attendance-dot faculty-dot" />
                  <p>Faculty Present</p>
                  <strong>39</strong>
                </div>
              </div>
            </div>
          </article>

          <article className="admin-card performance-card">
            <div className="admin-card-heading">
              <div>
                <p>Academic Performance</p>
                <h3>Monthly Overview</h3>
              </div>

              <span>📊</span>
            </div>

            <div className="performance-list">
              <div className="performance-item">
                <div>
                  <span>JEE Foundation</span>
                  <strong>88%</strong>
                </div>

                <div className="performance-bar">
                  <span style={{ width: "88%" }} />
                </div>
              </div>

              <div className="performance-item">
                <div>
                  <span>NEET Preparation</span>
                  <strong>92%</strong>
                </div>

                <div className="performance-bar">
                  <span style={{ width: "92%" }} />
                </div>
              </div>

              <div className="performance-item">
                <div>
                  <span>MHT-CET</span>
                  <strong>81%</strong>
                </div>

                <div className="performance-bar">
                  <span style={{ width: "81%" }} />
                </div>
              </div>

              <div className="performance-item">
                <div>
                  <span>Science Academy</span>
                  <strong>86%</strong>
                </div>

                <div className="performance-bar">
                  <span style={{ width: "86%" }} />
                </div>
              </div>
            </div>
          </article>
        </section>

        <section className="admin-middle-grid">
          <article className="admin-card students-table-card">
            <div className="admin-section-title">
              <div>
                <p>Admissions</p>
                <h3>Recent Students</h3>
              </div>

              <button type="button">View All</button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Batch</th>
                    <th>Admission Date</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div>{student.name.charAt(0)}</div>
                          <strong>{student.name}</strong>
                        </div>
                      </td>

                      <td>{student.course}</td>
                      <td>{student.batch}</td>
                      <td>{student.date}</td>

                      <td>
                        <span
                          className={`student-status ${
                            student.status === "Active"
                              ? "active-status"
                              : "pending-status"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="admin-card notices-card">
            <div className="admin-section-title">
              <div>
                <p>Announcements</p>
                <h3>Recent Notices</h3>
              </div>

              <button type="button">Add Notice</button>
            </div>

            <div className="notice-list">
              {notices.map((notice, index) => (
                <div className="notice-item" key={index}>
                  <div className="notice-icon">📢</div>

                  <div>
                    <strong>{notice.title}</strong>
                    <p>{notice.description}</p>
                    <span>◷ {notice.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="admin-bottom-grid">
          <article className="admin-card fees-card">
            <div className="admin-section-title">
              <div>
                <p>Fee Management</p>
                <h3>Upcoming Fee Dues</h3>
              </div>

              <button type="button">View Fees</button>
            </div>

            <div className="fee-list">
              {pendingFees.map((record, index) => (
                <div className="fee-item" key={index}>
                  <div className="fee-student">
                    <div>{record.name.charAt(0)}</div>

                    <span>
                      <strong>{record.name}</strong>
                      <small>{record.course}</small>
                    </span>
                  </div>

                  <div className="fee-amount">
                    <strong>{record.amount}</strong>
                    <span>Due: {record.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="admin-card quick-actions-card">
            <div className="admin-section-title">
              <div>
                <p>Management</p>
                <h3>Quick Actions</h3>
              </div>
            </div>

            <div className="quick-actions-grid">
              <button type="button">
                <span>🎓</span>
                Add Student
              </button>

              <button type="button">
                <span>👨‍🏫</span>
                Add Faculty
              </button>

              <button type="button">
                <span>📚</span>
                Add Course
              </button>

              <button type="button">
                <span>📢</span>
                Create Notice
              </button>

              <button type="button">
                <span>₹</span>
                Manage Fees
              </button>

              <button type="button">
                <span>📄</span>
                View Reports
              </button>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;

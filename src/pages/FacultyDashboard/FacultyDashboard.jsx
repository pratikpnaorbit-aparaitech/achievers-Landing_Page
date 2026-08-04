import { useState } from "react";
import "./FacultyDashboard.css";

const menuItems = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "students", icon: "👨‍🎓", label: "Students" },
  { id: "attendance", icon: "✓", label: "Attendance" },
  { id: "courses", icon: "📚", label: "My Courses" },
  { id: "assignments", icon: "📝", label: "Assignments" },
  { id: "notes", icon: "📄", label: "Notes" },
  { id: "marks", icon: "📊", label: "Marks" },
  { id: "parents", icon: "👨‍👩‍👧", label: "Parent Accounts" },
  { id: "timetable", icon: "📅", label: "Timetable" },
  { id: "messages", icon: "💬", label: "Messages" },
];

const todayClasses = [
  {
    id: 1,
    subject: "Web Development",
    className: "B.Sc. CS - Third Year",
    time: "10:00 AM - 11:00 AM",
    room: "Lab 2",
    status: "Upcoming",
  },
  {
    id: 2,
    subject: "Database Management",
    className: "B.Sc. CS - Second Year",
    time: "12:00 PM - 01:00 PM",
    room: "Room 204",
    status: "Upcoming",
  },
  {
    id: 3,
    subject: "Python Programming",
    className: "B.Sc. CS - First Year",
    time: "02:30 PM - 03:30 PM",
    room: "Lab 1",
    status: "Upcoming",
  },
];

const recentStudents = [
  {
    id: 1,
    initials: "AS",
    name: "Aarav Sharma",
    rollNo: "CS301",
    course: "B.Sc. CS",
    attendance: "92%",
    status: "Active",
  },
  {
    id: 2,
    initials: "PP",
    name: "Priya Patil",
    rollNo: "CS302",
    course: "B.Sc. CS",
    attendance: "88%",
    status: "Active",
  },
  {
    id: 3,
    initials: "RK",
    name: "Rahul Kulkarni",
    rollNo: "CS303",
    course: "B.Sc. CS",
    attendance: "76%",
    status: "Warning",
  },
  {
    id: 4,
    initials: "SN",
    name: "Sneha Naik",
    rollNo: "CS304",
    course: "B.Sc. CS",
    attendance: "95%",
    status: "Active",
  },
];

const activities = [
  {
    id: 1,
    icon: "✓",
    title: "Attendance marked",
    description: "B.Sc. CS Third Year",
    time: "20 minutes ago",
  },
  {
    id: 2,
    icon: "📝",
    title: "Assignment uploaded",
    description: "React Components Assignment",
    time: "1 hour ago",
  },
  {
    id: 3,
    icon: "📊",
    title: "Marks updated",
    description: "Python Internal Examination",
    time: "3 hours ago",
  },
  {
    id: 4,
    icon: "👨‍🎓",
    title: "New student added",
    description: "Rohan Deshmukh",
    time: "Yesterday",
  },
];

function FacultyDashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="faculty-dashboard">
      {sidebarOpen && (
        <button
          type="button"
          className="faculty-sidebar-overlay"
          aria-label="Close sidebar"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`faculty-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}
      >
        <div className="faculty-brand">
          <div className="faculty-brand-icon">A</div>

          <div>
            <h2>Aparaitech</h2>
            <span>Education ERP</span>
          </div>

          <button
            type="button"
            className="faculty-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="faculty-profile-card">
          <div className="faculty-profile-avatar">SK</div>

          <div className="faculty-profile-info">
            <h3>Prof. Snehal Kulkarni</h3>
            <p>Computer Science Faculty</p>
          </div>
        </div>

        <nav className="faculty-navigation">
          <p className="faculty-menu-heading">MAIN MENU</p>

          {menuItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`faculty-menu-item ${
                activeMenu === item.id ? "active" : ""
              }`}
              onClick={() => {
                setActiveMenu(item.id);
                closeSidebar();
              }}
            >
              <span className="faculty-menu-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.id === "messages" && (
                <span className="faculty-menu-badge">4</span>
              )}
            </button>
          ))}
        </nav>

        <div className="faculty-sidebar-footer">
          <button type="button" className="faculty-settings-button">
            <span>⚙</span>
            Settings
          </button>

          <button type="button" className="faculty-logout-button">
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="faculty-main-content">
        <header className="faculty-topbar">
          <div className="faculty-topbar-left">
            <button
              type="button"
              className="faculty-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              ☰
            </button>

            <div>
              <h1>Faculty Dashboard</h1>
              <p>Welcome back, Prof. Snehal Kulkarni</p>
            </div>
          </div>

          <div className="faculty-topbar-right">
            <div className="faculty-search-box">
              <span>⌕</span>
              <input type="text" placeholder="Search students, courses..." />
            </div>

            <div className="faculty-notification-wrapper">
              <button
                type="button"
                className="faculty-icon-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                🔔
                <span className="faculty-notification-dot" />
              </button>

              {showNotifications && (
                <div className="faculty-notification-dropdown">
                  <div className="faculty-notification-header">
                    <h3>Notifications</h3>
                    <span>3 New</span>
                  </div>

                  <div className="faculty-notification-item">
                    <div className="faculty-notification-symbol">📝</div>
                    <div>
                      <h4>New assignment submission</h4>
                      <p>Priya Patil submitted React Assignment.</p>
                      <span>10 minutes ago</span>
                    </div>
                  </div>

                  <div className="faculty-notification-item">
                    <div className="faculty-notification-symbol">📅</div>
                    <div>
                      <h4>Faculty meeting</h4>
                      <p>Department meeting scheduled at 4:00 PM.</p>
                      <span>1 hour ago</span>
                    </div>
                  </div>

                  <div className="faculty-notification-item">
                    <div className="faculty-notification-symbol">👨‍🎓</div>
                    <div>
                      <h4>Attendance warning</h4>
                      <p>Three students have attendance below 75%.</p>
                      <span>2 hours ago</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button type="button" className="faculty-user-button">
              <div className="faculty-topbar-avatar">SK</div>
              <div>
                <strong>Snehal K.</strong>
                <span>Faculty</span>
              </div>
              <span className="faculty-arrow">⌄</span>
            </button>
          </div>
        </header>

        <section className="faculty-page-content">
          <div className="faculty-welcome-banner">
            <div className="faculty-welcome-content">
              <span className="faculty-welcome-label">ACADEMIC SESSION 2026</span>
              <h2>Good morning, Professor!</h2>
              <p>
                You have 3 classes, 8 pending submissions and one faculty
                meeting scheduled today.
              </p>

              <div className="faculty-banner-buttons">
                <button type="button" className="faculty-primary-button">
                  Mark Attendance
                </button>

                <button type="button" className="faculty-secondary-button">
                  View Timetable
                </button>
              </div>
            </div>

            <div className="faculty-banner-illustration">
              <div className="faculty-illustration-circle">
                <span>🎓</span>
              </div>
            </div>
          </div>

          <div className="faculty-stats-grid">
            <article className="faculty-stat-card">
              <div className="faculty-stat-icon blue">👨‍🎓</div>

              <div className="faculty-stat-info">
                <p>Total Students</p>
                <h3>248</h3>
                <span className="faculty-positive-text">↑ 12 this month</span>
              </div>
            </article>

            <article className="faculty-stat-card">
              <div className="faculty-stat-icon green">✓</div>

              <div className="faculty-stat-info">
                <p>Today's Attendance</p>
                <h3>91.8%</h3>
                <span className="faculty-positive-text">↑ 2.4% improved</span>
              </div>
            </article>

            <article className="faculty-stat-card">
              <div className="faculty-stat-icon orange">📚</div>

              <div className="faculty-stat-info">
                <p>Active Courses</p>
                <h3>6</h3>
                <span>Across 3 classes</span>
              </div>
            </article>

            <article className="faculty-stat-card">
              <div className="faculty-stat-icon purple">📝</div>

              <div className="faculty-stat-info">
                <p>Pending Submissions</p>
                <h3>18</h3>
                <span className="faculty-warning-text">Needs attention</span>
              </div>
            </article>
          </div>

          <div className="faculty-dashboard-grid">
            <section className="faculty-panel faculty-classes-panel">
              <div className="faculty-panel-header">
                <div>
                  <h3>Today's Classes</h3>
                  <p>Friday, 31 July 2026</p>
                </div>

                <button type="button" className="faculty-text-button">
                  View timetable →
                </button>
              </div>

              <div className="faculty-class-list">
                {todayClasses.map((item, index) => (
                  <article className="faculty-class-card" key={item.id}>
                    <div
                      className={`faculty-class-time class-color-${index + 1}`}
                    >
                      <strong>{item.time.split(" - ")[0]}</strong>
                      <span>{item.time.split(" - ")[1]}</span>
                    </div>

                    <div className="faculty-class-details">
                      <h4>{item.subject}</h4>
                      <p>{item.className}</p>

                      <div className="faculty-class-meta">
                        <span>📍 {item.room}</span>
                        <span>👥 42 Students</span>
                      </div>
                    </div>

                    <div className="faculty-class-actions">
                      <span className="faculty-status-badge">
                        {item.status}
                      </span>

                      <button type="button">View Class</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="faculty-panel faculty-quick-actions-panel">
              <div className="faculty-panel-header">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Frequently used actions</p>
                </div>
              </div>

              <div className="faculty-quick-actions">
                <button type="button" className="faculty-quick-action">
                  <span className="faculty-quick-icon blue">✓</span>
                  <div>
                    <strong>Mark Attendance</strong>
                    <small>Record today's attendance</small>
                  </div>
                </button>

                <button type="button" className="faculty-quick-action">
                  <span className="faculty-quick-icon purple">📝</span>
                  <div>
                    <strong>Create Assignment</strong>
                    <small>Assign work to students</small>
                  </div>
                </button>

                <button type="button" className="faculty-quick-action">
                  <span className="faculty-quick-icon green">📊</span>
                  <div>
                    <strong>Enter Marks</strong>
                    <small>Update examination marks</small>
                  </div>
                </button>

                <button type="button" className="faculty-quick-action">
                  <span className="faculty-quick-icon orange">📄</span>
                  <div>
                    <strong>Upload Notes</strong>
                    <small>Share study material</small>
                  </div>
                </button>
              </div>
            </section>
          </div>

          <div className="faculty-bottom-grid">
            <section className="faculty-panel faculty-students-panel">
              <div className="faculty-panel-header">
                <div>
                  <h3>Student Overview</h3>
                  <p>Recently active students</p>
                </div>

                <button type="button" className="faculty-text-button">
                  View all students →
                </button>
              </div>

              <div className="faculty-table-wrapper">
                <table className="faculty-student-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Roll Number</th>
                      <th>Course</th>
                      <th>Attendance</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentStudents.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <div className="faculty-student-name">
                            <div className="faculty-student-avatar">
                              {student.initials}
                            </div>

                            <div>
                              <strong>{student.name}</strong>
                              <span>student@college.edu</span>
                            </div>
                          </div>
                        </td>

                        <td>{student.rollNo}</td>
                        <td>{student.course}</td>

                        <td>
                          <div className="faculty-attendance-cell">
                            <strong>{student.attendance}</strong>

                            <div className="faculty-progress-track">
                              <span
                                style={{
                                  width: student.attendance,
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`faculty-table-status ${
                              student.status === "Warning"
                                ? "warning"
                                : "active"
                            }`}
                          >
                            {student.status}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="faculty-table-action"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="faculty-panel faculty-activity-panel">
              <div className="faculty-panel-header">
                <div>
                  <h3>Recent Activity</h3>
                  <p>Your latest updates</p>
                </div>
              </div>

              <div className="faculty-activity-list">
                {activities.map((activity) => (
                  <article className="faculty-activity-item" key={activity.id}>
                    <div className="faculty-activity-icon">
                      {activity.icon}
                    </div>

                    <div className="faculty-activity-content">
                      <h4>{activity.title}</h4>
                      <p>{activity.description}</p>
                      <span>{activity.time}</span>
                    </div>
                  </article>
                ))}
              </div>

              <button type="button" className="faculty-full-width-button">
                View Complete Activity
              </button>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

export default FacultyDashboard;
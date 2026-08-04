import { useState } from "react";
import "./SuperAdminDashboard.css";

const menuItems = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "branches", icon: "🏫", label: "Branches" },
  { id: "admins", icon: "🛡️", label: "Admins" },
  { id: "faculty", icon: "👨‍🏫", label: "Faculty" },
  { id: "students", icon: "🎓", label: "Students" },
  { id: "parents", icon: "👨‍👩‍👧", label: "Parents" },
  { id: "courses", icon: "📚", label: "Courses" },
  { id: "fees", icon: "₹", label: "Fees" },
  { id: "attendance", icon: "✓", label: "Attendance" },
  { id: "notices", icon: "📢", label: "Notices" },
  { id: "reports", icon: "📊", label: "Reports" },
  { id: "activity", icon: "📜", label: "Activity Logs" },
  { id: "settings", icon: "⚙", label: "Settings" },
];

const dashboardStats = [
  {
    id: 1,
    title: "Total Students",
    value: "2,846",
    change: "+12.5%",
    icon: "🎓",
    type: "blue",
  },
  {
    id: 2,
    title: "Total Faculty",
    value: "184",
    change: "+8.2%",
    icon: "👨‍🏫",
    type: "purple",
  },
  {
    id: 3,
    title: "Total Parents",
    value: "2,310",
    change: "+10.4%",
    icon: "👨‍👩‍👧",
    type: "orange",
  },
  {
    id: 4,
    title: "Total Admins",
    value: "16",
    change: "+2",
    icon: "🛡️",
    type: "green",
  },
];

const recentActivities = [
  {
    id: 1,
    user: "Admin Snehal",
    action: "added a new faculty member",
    target: "Prof. Vivek Patil",
    time: "10 minutes ago",
    icon: "👨‍🏫",
    type: "faculty",
  },
  {
    id: 2,
    user: "Prof. Vivek Patil",
    action: "added a new student",
    target: "Rahul Shinde",
    time: "24 minutes ago",
    icon: "🎓",
    type: "student",
  },
  {
    id: 3,
    user: "Prof. Sneha More",
    action: "marked attendance for",
    target: "B.Sc. CS - Third Year",
    time: "45 minutes ago",
    icon: "✓",
    type: "attendance",
  },
  {
    id: 4,
    user: "Admin Sakshi",
    action: "published a new notice",
    target: "Semester Examination Schedule",
    time: "1 hour ago",
    icon: "📢",
    type: "notice",
  },
  {
    id: 5,
    user: "Prof. Amit Jadhav",
    action: "created parent login for",
    target: "Parent of Priya Jadhav",
    time: "2 hours ago",
    icon: "👨‍👩‍👧",
    type: "parent",
  },
];

const pendingApprovals = [
  {
    id: 1,
    title: "Faculty Approvals",
    count: 5,
    description: "New faculty accounts awaiting approval",
    icon: "👨‍🏫",
  },
  {
    id: 2,
    title: "Student Admissions",
    count: 12,
    description: "Student admissions pending verification",
    icon: "🎓",
  },
  {
    id: 3,
    title: "Parent Accounts",
    count: 8,
    description: "Parent login requests awaiting activation",
    icon: "👨‍👩‍👧",
  },
];

const branches = [
  {
    id: 1,
    name: "Baramati Main Branch",
    students: 1120,
    faculty: 72,
    attendance: "92%",
    status: "Active",
  },
  {
    id: 2,
    name: "Pune Branch",
    students: 840,
    faculty: 54,
    attendance: "89%",
    status: "Active",
  },
  {
    id: 3,
    name: "Solapur Branch",
    students: 566,
    faculty: 38,
    attendance: "87%",
    status: "Active",
  },
  {
    id: 4,
    name: "Satara Branch",
    students: 320,
    faculty: 20,
    attendance: "85%",
    status: "Review",
  },
];

const chartBars = [42, 55, 48, 68, 62, 76, 82, 74, 88, 92, 86, 96];

function SuperAdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const handleMenuClick = (menuId) => {
    setActiveMenu(menuId);
    setSidebarOpen(false);
  };

  return (
    <div className="super-admin-dashboard">
      <aside
        className={`super-admin-sidebar ${
          sidebarOpen ? "super-admin-sidebar-open" : ""
        }`}
      >
        <div className="super-admin-brand">
          <div className="super-admin-brand-logo">A</div>

          <div>
            <h2>Achievers</h2>
            <p>Education ERP</p>
          </div>

          <button
            type="button"
            className="super-admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <div className="super-admin-role-card">
          <div className="super-admin-role-icon">SA</div>

          <div>
            <strong>Super Admin</strong>
            <span>Full system access</span>
          </div>
        </div>

        <nav className="super-admin-navigation">
          <p className="super-admin-menu-title">MAIN MENU</p>

          {menuItems.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`super-admin-menu-item ${
                activeMenu === item.id ? "active" : ""
              }`}
              onClick={() => handleMenuClick(item.id)}
            >
              <span className="super-admin-menu-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.id === "activity" && (
                <span className="super-admin-menu-badge">9+</span>
              )}
            </button>
          ))}
        </nav>

        <div className="super-admin-sidebar-footer">
          <button type="button" className="super-admin-logout-button">
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="super-admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="super-admin-main">
        <header className="super-admin-topbar">
          <div className="super-admin-topbar-left">
            <button
              type="button"
              className="super-admin-mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              ☰
            </button>

            <div>
              <p>Welcome back, Sakshi</p>
              <h1>Super Admin Dashboard</h1>
            </div>
          </div>

          <div className="super-admin-topbar-actions">
            <label className="super-admin-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Search students, faculty..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
              />
            </label>

            <div className="super-admin-dropdown-wrapper">
              <button
                type="button"
                className="super-admin-icon-button"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfile(false);
                }}
                aria-label="Notifications"
              >
                🔔
                <span className="super-admin-notification-dot" />
              </button>

              {showNotifications && (
                <div className="super-admin-dropdown super-admin-notification-dropdown">
                  <div className="super-admin-dropdown-header">
                    <h3>Notifications</h3>
                    <button type="button">Mark all read</button>
                  </div>

                  <div className="super-admin-notification-item">
                    <span>👨‍🏫</span>
                    <div>
                      <strong>New faculty approval</strong>
                      <p>Three faculty accounts require approval.</p>
                    </div>
                  </div>

                  <div className="super-admin-notification-item">
                    <span>₹</span>
                    <div>
                      <strong>Fee collection updated</strong>
                      <p>Today&apos;s collection crossed ₹1.2 lakh.</p>
                    </div>
                  </div>

                  <div className="super-admin-notification-item">
                    <span>📢</span>
                    <div>
                      <strong>New notice published</strong>
                      <p>Semester examination schedule was published.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="super-admin-dropdown-wrapper">
              <button
                type="button"
                className="super-admin-profile-button"
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
              >
                <div className="super-admin-profile-avatar">SS</div>

                <div className="super-admin-profile-info">
                  <strong>Sakshi Shinde</strong>
                  <span>Super Admin</span>
                </div>

                <span className="super-admin-profile-arrow">⌄</span>
              </button>

              {showProfile && (
                <div className="super-admin-dropdown super-admin-profile-dropdown">
                  <button type="button">My Profile</button>
                  <button type="button">Account Settings</button>
                  <button type="button">System Settings</button>
                  <button type="button" className="logout">
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="super-admin-content">
          <section className="super-admin-welcome-banner">
            <div>
              <span className="super-admin-banner-label">
                Academic Year 2026–27
              </span>

              <h2>Manage your complete education system</h2>

              <p>
                Monitor administrators, faculty, students, parents, attendance,
                fees and every system activity from one central dashboard.
              </p>

              <div className="super-admin-banner-actions">
                <button type="button" className="super-admin-primary-button">
                  + Add New Admin
                </button>

                <button type="button" className="super-admin-secondary-button">
                  View Activity Logs
                </button>
              </div>
            </div>

            <div className="super-admin-banner-illustration">
              <div className="super-admin-illustration-circle">
                <span>🎓</span>
              </div>

              <div className="super-admin-floating-card card-one">
                <strong>92%</strong>
                <span>Attendance</span>
              </div>

              <div className="super-admin-floating-card card-two">
                <strong>2,846</strong>
                <span>Students</span>
              </div>
            </div>
          </section>

          <section className="super-admin-stats-grid">
            {dashboardStats.map((stat) => (
              <article className="super-admin-stat-card" key={stat.id}>
                <div
                  className={`super-admin-stat-icon super-admin-stat-${stat.type}`}
                >
                  {stat.icon}
                </div>

                <div className="super-admin-stat-content">
                  <p>{stat.title}</p>
                  <h3>{stat.value}</h3>
                  <span>
                    <strong>{stat.change}</strong> from last month
                  </span>
                </div>

                <button type="button" aria-label={`View ${stat.title}`}>
                  →
                </button>
              </article>
            ))}
          </section>

          <section className="super-admin-dashboard-grid">
            <article className="super-admin-card super-admin-analytics-card">
              <div className="super-admin-card-header">
                <div>
                  <p>OVERVIEW</p>
                  <h3>Student Growth</h3>
                </div>

                <select defaultValue="year">
                  <option value="year">This Year</option>
                  <option value="month">This Month</option>
                  <option value="week">This Week</option>
                </select>
              </div>

              <div className="super-admin-growth-summary">
                <div>
                  <strong>2,846</strong>
                  <span>Total enrolled students</span>
                </div>

                <p>↗ 12.5% growth</p>
              </div>

              <div className="super-admin-chart">
                <div className="super-admin-chart-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>

                <div className="super-admin-chart-bars">
                  {chartBars.map((height, index) => (
                    <div className="super-admin-bar-column" key={index}>
                      <div
                        className="super-admin-bar"
                        style={{ height: `${height}%` }}
                      />

                      <span>
                        {
                          [
                            "Jan",
                            "Feb",
                            "Mar",
                            "Apr",
                            "May",
                            "Jun",
                            "Jul",
                            "Aug",
                            "Sep",
                            "Oct",
                            "Nov",
                            "Dec",
                          ][index]
                        }
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="super-admin-card super-admin-attendance-card">
              <div className="super-admin-card-header">
                <div>
                  <p>TODAY</p>
                  <h3>Attendance Overview</h3>
                </div>

                <button type="button">View Report</button>
              </div>

              <div className="super-admin-attendance-circle">
                <div>
                  <strong>92%</strong>
                  <span>Present</span>
                </div>
              </div>

              <div className="super-admin-attendance-details">
                <div>
                  <span className="present" />
                  <p>
                    Present
                    <strong>2,618</strong>
                  </p>
                </div>

                <div>
                  <span className="absent" />
                  <p>
                    Absent
                    <strong>228</strong>
                  </p>
                </div>
              </div>
            </article>
          </section>

          <section className="super-admin-lower-grid">
            <article className="super-admin-card super-admin-activity-card">
              <div className="super-admin-card-header">
                <div>
                  <p>LIVE TRACKING</p>
                  <h3>Recent System Activities</h3>
                </div>

                <button type="button">View All</button>
              </div>

              <div className="super-admin-activity-list">
                {recentActivities.map((activity) => (
                  <div className="super-admin-activity-item" key={activity.id}>
                    <div
                      className={`super-admin-activity-icon ${activity.type}`}
                    >
                      {activity.icon}
                    </div>

                    <div className="super-admin-activity-content">
                      <p>
                        <strong>{activity.user}</strong> {activity.action}
                      </p>

                      <span>{activity.target}</span>
                    </div>

                    <time>{activity.time}</time>
                  </div>
                ))}
              </div>
            </article>

            <article className="super-admin-card super-admin-approvals-card">
              <div className="super-admin-card-header">
                <div>
                  <p>ACTION REQUIRED</p>
                  <h3>Pending Approvals</h3>
                </div>

                <span className="super-admin-total-pending">25 Pending</span>
              </div>

              <div className="super-admin-approval-list">
                {pendingApprovals.map((approval) => (
                  <div className="super-admin-approval-item" key={approval.id}>
                    <div className="super-admin-approval-icon">
                      {approval.icon}
                    </div>

                    <div>
                      <strong>{approval.title}</strong>
                      <p>{approval.description}</p>
                    </div>

                    <button type="button">
                      {approval.count}
                      <span>→</span>
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className="super-admin-review-button">
                Review All Approvals
              </button>
            </article>
          </section>

          <section className="super-admin-card super-admin-branch-card">
            <div className="super-admin-card-header">
              <div>
                <p>INSTITUTION NETWORK</p>
                <h3>Branch Performance</h3>
              </div>

              <button type="button">Manage Branches</button>
            </div>

            <div className="super-admin-table-wrapper">
              <table className="super-admin-table">
                <thead>
                  <tr>
                    <th>Branch Name</th>
                    <th>Students</th>
                    <th>Faculty</th>
                    <th>Attendance</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {branches.map((branch) => (
                    <tr key={branch.id}>
                      <td>
                        <div className="super-admin-branch-name">
                          <span>{branch.name.charAt(0)}</span>
                          <strong>{branch.name}</strong>
                        </div>
                      </td>

                      <td>{branch.students}</td>
                      <td>{branch.faculty}</td>
                      <td>
                        <div className="super-admin-progress-cell">
                          <div>
                            <span
                              style={{
                                width: branch.attendance,
                              }}
                            />
                          </div>

                          <strong>{branch.attendance}</strong>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`super-admin-status ${
                            branch.status === "Active" ? "active" : "review"
                          }`}
                        >
                          {branch.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="super-admin-table-action"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default SuperAdminDashboard;
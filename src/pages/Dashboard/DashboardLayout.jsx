import { useState } from "react";
import {
  FaBars,
  FaChevronRight,
  FaKey,
  FaPowerOff,
  FaTimes,
  FaUserCircle,
} from "react-icons/fa";
import { Link } from "react-router-dom";

import logo from "../../assets/achievers-logo.png";
import { api, messageFromError } from "../../config/api";
import { useAuth } from "../../context/authState";
import "./dashboard.css";

function DashboardLayout({
  title,
  subtitle,
  navigation,
  activeTab,
  onTabChange,
  children,
}) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [passwordStatus, setPasswordStatus] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const changeTab = (tab) => {
    onTabChange?.(tab);
    setSidebarOpen(false);
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setPasswordSaving(true);
    setPasswordStatus("");
    try {
      const { data } = await api.patch("/auth/change-password", passwordForm);
      setPasswordStatus(data.message);
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } catch (error) {
      setPasswordStatus(messageFromError(error, "Password could not be updated."));
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="dashboard-shell">
      <button
        type="button"
        className="dashboard-mobile-menu"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open dashboard navigation"
      >
        <FaBars />
      </button>

      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close dashboard navigation"
        />
      )}

      <aside className={`dashboard-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <div className="dashboard-brand">
          <img src={logo} alt="Achievers Academy" />
          <span>
            <strong>Achievers</strong>
            Academy Portal
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        <div className="dashboard-user-card">
          <FaUserCircle />
          <span>
            <strong>{user?.name}</strong>
            {user?.role} account
          </span>
        </div>

        <nav className="dashboard-navigation" aria-label="Dashboard">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.id}
              className={activeTab === item.id ? "is-active" : ""}
              onClick={() => changeTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              <FaChevronRight className="nav-chevron" />
            </button>
          ))}
        </nav>

        <div className="dashboard-sidebar-footer">
          <button type="button" onClick={() => setPasswordOpen(true)}>
            <FaKey />
            Change password
          </button>
          <button type="button" onClick={logout}>
            <FaPowerOff />
            Log out
          </button>
          <Link to="/">View public website</Link>
        </div>
      </aside>

      <div className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <p>{user?.role} workspace</p>
            <h1>{title}</h1>
            {subtitle && <span>{subtitle}</span>}
          </div>
          <div className="dashboard-topbar-user">
            <span>
              <strong>{user?.name}</strong>
              {user?.email}
            </span>
            <div>{user?.name?.charAt(0)?.toUpperCase()}</div>
          </div>
        </header>

        <main className="dashboard-main">{children}</main>
      </div>

      {passwordOpen && (
        <div className="dashboard-modal-layer" role="presentation">
          <div className="dashboard-modal" role="dialog" aria-modal="true">
            <div className="dashboard-modal-heading">
              <div>
                <p>Account security</p>
                <h2>Change password</h2>
              </div>
              <button
                type="button"
                onClick={() => setPasswordOpen(false)}
                aria-label="Close password form"
              >
                <FaTimes />
              </button>
            </div>
            {passwordStatus && (
              <div className="dashboard-inline-message">{passwordStatus}</div>
            )}
            <form onSubmit={submitPassword} className="dashboard-form">
              <label>
                Current password
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      currentPassword: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  minLength="8"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      newPassword: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <button type="submit" className="dashboard-primary-button">
                {passwordSaving ? "Updating..." : "Update password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;

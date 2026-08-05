import { useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaGraduationCap,
  FaLock,
  FaUserShield,
} from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";

import logo from "../../assets/achievers-logo.png";
import { messageFromError } from "../../config/api";
import { useAuth } from "../../context/authState";
import "./Login.css";

const roleHome = {
  admin: "/admin",
  accountant: "/accountant",
  student: "/student",
  teacher: "/teacher",
};

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) navigate(roleHome[user.role] || "/", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const loggedInUser = await login(email.trim().toLowerCase(), password);
      const requestedPath = location.state?.from;
      navigate(
        requestedPath && requestedPath.startsWith(`/${loggedInUser.role}`)
          ? requestedPath
          : roleHome[loggedInUser.role],
        { replace: true },
      );
    } catch (requestError) {
      setError(messageFromError(requestError, "Unable to log in."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <Link to="/" className="login-back-link">
          <FaArrowLeft />
          Back to website
        </Link>

        <div className="login-brand-copy">
          <img src={logo} alt="Achievers Academy" />
          <span>Secure Academy Portal</span>
          <h1>One login. The right dashboard for every role.</h1>
          <p>
            Students can view fees and installments, teachers can track salary,
            accountants manage fees, expenses and salaries from their own secure workspace.
          </p>

          <div className="login-role-list">
            <div>
              <FaUserShield />
              <span>
                <strong>Administrator</strong>
                Create accountant access and reset their username or password
              </span>
            </div>
            <div>
              <FaUserShield />
              <span>
                <strong>Accountant</strong>
                Separate dashboard for finance, fee collection and reports
              </span>
            </div>
            <div>
              <FaGraduationCap />
              <span>
                <strong>Student &amp; Teacher</strong>
                Access only through credentials created by the academy
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <div className="login-card-heading">
            <span className="login-lock">
              <FaLock />
            </span>
            <div>
              <p>Welcome back</p>
              <h2>Log in to your account</h2>
            </div>
          </div>

          <p className="login-helper">
            Use the email and password provided by the academy administrator.
            New accounts cannot be created from this page.
          </p>

          {error && (
            <div className="login-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <span className="login-password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </span>
            </label>

            <button className="login-submit" type="submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Log in securely"}
            </button>
          </form>

          <p className="login-support">
            Forgot your password or account inactive? Contact the academy
            administrator.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;

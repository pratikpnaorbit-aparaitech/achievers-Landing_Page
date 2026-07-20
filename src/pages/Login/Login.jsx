import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield
} from "react-icons/fa";

import "./Login.css";
import logo from "../../assets/achievers-logo.png";

function Login() {

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    if (
      email === "student@achievers.com" &&
      password === "123456"
    ) {
      navigate("/student");
    } else {
      alert("Invalid Email or Password");
    }
  };

  return (
    <div className="login-page">

      <div className="login-card">

        <div className="login-header">

          <img
            src={logo}
            alt="Achievers Academy"
            className="login-logo"
          />

          <h1>Welcome Back</h1>

          <p>
            Sign in to continue your learning journey.
          </p>

        </div>

        <form className="login-form" onSubmit={handleLogin}>

          <label>Email Address</label>

          <div className="input-box">
            <FaEnvelope />

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <label>Password</label>

          <div className="input-box">
            <FaLock />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>

          </div>

          <div className="login-options">

            <label className="remember">
              <input type="checkbox" />
              Remember Me
            </label>

            <a href="#">Forgot Password?</a>

          </div>

          <button type="submit" className="login-btn-page">
            Login
          </button>

        </form>

        <div className="role-section">

          <p className="role-title">Continue As</p>

          <div className="role-cards">

            <button type="button" className="role-card">
              <FaUserGraduate />
              <span>Student</span>
            </button>

            <button type="button" className="role-card">
              <FaChalkboardTeacher />
              <span>Faculty</span>
            </button>

            <button type="button" className="role-card">
              <FaUserShield />
              <span>Admin</span>
            </button>

          </div>

        </div>

        <Link to="/" className="back-home">
          ? Back to Home
        </Link>

      </div>

    </div>
  );
}

export default Login;

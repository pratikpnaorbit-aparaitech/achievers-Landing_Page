import { FaUserGraduate, FaEnvelope, FaPhone, FaBookOpen } from "react-icons/fa";
import "./StudentProfile.css";

function StudentProfile() {
  return (
    <div className="student-profile-page">
      <div className="profile-header">
        <div className="profile-avatar">
          <FaUserGraduate />
        </div>

        <div>
          <p>Student Profile</p>
          <h1>Student</h1>
          <span>Achievers Academy</span>
        </div>
      </div>

      <div className="profile-details">
        <div className="profile-info-card">
          <FaUserGraduate />
          <div>
            <span>Student ID</span>
            <strong>ACH-2026-001</strong>
          </div>
        </div>

        <div className="profile-info-card">
          <FaBookOpen />
          <div>
            <span>Class / Batch</span>
            <strong>Science - 2026</strong>
          </div>
        </div>

        <div className="profile-info-card">
          <FaEnvelope />
          <div>
            <span>Email</span>
            <strong>student@achievers.com</strong>
          </div>
        </div>

        <div className="profile-info-card">
          <FaPhone />
          <div>
            <span>Contact</span>
            <strong>+91 XXXXX XXXXX</strong>
          </div>
        </div>
      </div>

      <div className="academic-card">
        <h2>Academic Overview</h2>

        <div className="academic-grid">
          <div>
            <span>Courses</span>
            <strong>5</strong>
          </div>

          <div>
            <span>Attendance</span>
            <strong>92%</strong>
          </div>

          <div>
            <span>Average Score</span>
            <strong>88%</strong>
          </div>

          <div>
            <span>Fee Status</span>
            <strong>Paid</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;

import {
  FaClipboardList,
  FaBookOpen,
  FaClock,
  FaCheckCircle
} from "react-icons/fa";

import "./Assignments.css";

function Assignments() {
  const assignments = [
    {
      subject: "Mathematics",
      title: "Trigonometry Practice Set",
      dueDate: "28 July 2026",
      status: "Pending"
    },
    {
      subject: "Physics",
      title: "Current Electricity Problems",
      dueDate: "30 July 2026",
      status: "Pending"
    },
    {
      subject: "Chemistry",
      title: "Organic Chemistry Worksheet",
      dueDate: "22 July 2026",
      status: "Completed"
    }
  ];

  return (
    <div className="assignments-page">

      <div className="assignments-header">
        <div>
          <p>Achievers Academy</p>
          <h1>My Assignments</h1>
          <span>View and track your academic assignments.</span>
        </div>

        <div className="assignments-header-icon">
          <FaClipboardList />
        </div>
      </div>

      <div className="assignment-summary">

        <div className="assignment-summary-card">
          <FaBookOpen />
          <div>
            <span>Total Assignments</span>
            <strong>3</strong>
          </div>
        </div>

        <div className="assignment-summary-card">
          <FaClock />
          <div>
            <span>Pending</span>
            <strong>2</strong>
          </div>
        </div>

        <div className="assignment-summary-card">
          <FaCheckCircle />
          <div>
            <span>Completed</span>
            <strong>1</strong>
          </div>
        </div>

      </div>

      <div className="assignment-list">

        <h2>Assignments</h2>

        {assignments.map((assignment, index) => (
          <div className="assignment-card" key={index}>

            <div className="assignment-info">
              <span className="assignment-subject">
                {assignment.subject}
              </span>

              <h3>{assignment.title}</h3>

              <p>Due Date: {assignment.dueDate}</p>
            </div>

            <span
              className={
                assignment.status === "Completed"
                  ? "assignment-status completed"
                  : "assignment-status pending"
              }
            >
              {assignment.status}
            </span>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Assignments;

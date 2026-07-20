import "./MyCourses.css";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPlayCircle, FaDownload } from "react-icons/fa";

const courses = [
  {
    title: "Mathematics",
    faculty: "Prof. Rahul Patil",
    lessons: 42,
    progress: 85,
  },
  {
    title: "Physics",
    faculty: "Prof. Amit Kulkarni",
    lessons: 38,
    progress: 72,
  },
  {
    title: "Chemistry",
    faculty: "Prof. Sneha Joshi",
    lessons: 46,
    progress: 91,
  },
  {
    title: "Biology",
    faculty: "Prof. Priya Deshmukh",
    lessons: 35,
    progress: 64,
  },
];

function MyCourses() {
  return (
    <div className="courses-page">

      <div className="top-bar">

        <Link to="/student" className="back-btn">
          <FaArrowLeft /> Dashboard
        </Link>

        <h1>My Courses</h1>

      </div>

      <div className="course-grid">
        {courses.map((course, index) => (
          <div className="course-card" key={index}>

            <h2>{course.title}</h2>

            <p>
              Faculty: <strong>{course.faculty}</strong>
            </p>

            <p>{course.lessons} Lessons</p>

            <div className="progress">
              <div
                className="progress-fill"
                style={{ width: `${course.progress}%` }}
              ></div>
            </div>

            <span>{course.progress}% Completed</span>

            <div className="buttons">

              <button type="button" className="learn-btn" onClick={() => navigate(`/course/${encodeURIComponent(course.title)}`)}>
                <FaPlayCircle />
                Continue
              </button>

              <button className="notes-btn">
                <FaDownload />
                Notes
              </button>

            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

export default MyCourses;


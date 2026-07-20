import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaPlay, FaFilePdf, FaClipboardList, FaCheckCircle } from "react-icons/fa";
import "./CourseDetail.css";

const lessons = [
  { title: "Introduction and Basic Concepts", duration: "18 min" },
  { title: "Important Formulas and Methods", duration: "25 min" },
  { title: "Solved Practice Questions", duration: "32 min" },
  { title: "Exam Preparation Strategy", duration: "20 min" },
];

function CourseDetail() {
  const { courseName } = useParams();
  const formattedName = decodeURIComponent(courseName || "Course");

  return (
    <div className="course-detail-page">
      <header className="course-detail-header">
        <Link to="/my-courses" className="course-back-btn">
          <FaArrowLeft /> My Courses
        </Link>

        <div>
          <p>Achievers Academy</p>
          <h1>{formattedName}</h1>
        </div>
      </header>

      <section className="course-detail-layout">
        <main className="video-section">
          <div className="video-player">
            <button type="button" className="play-button">
              <FaPlay />
            </button>
            <p>Video Lecture</p>
          </div>

          <div className="lesson-description">
            <span>Current Lesson</span>
            <h2>Introduction and Basic Concepts</h2>
            <p>
              Learn the important concepts, formulas and exam-focused methods
              with step-by-step explanations.
            </p>
          </div>

          <div className="course-actions">
            <button type="button">
              <FaFilePdf /> Download Notes
            </button>
            <button type="button">
              <FaClipboardList /> Start Assignment
            </button>
          </div>
        </main>

        <aside className="lessons-panel">
          <div className="progress-box">
            <div>
              <p>Course Progress</p>
              <strong>72%</strong>
            </div>
            <div className="detail-progress">
              <div className="detail-progress-fill"></div>
            </div>
          </div>

          <h2>Course Lessons</h2>

          <div className="lesson-list">
            {lessons.map((lesson, index) => (
              <button
                type="button"
                className={`lesson-item ${index === 0 ? "active" : ""}`}
                key={lesson.title}
              >
                <div className="lesson-number">{index + 1}</div>
                <div>
                  <strong>{lesson.title}</strong>
                  <span>{lesson.duration}</span>
                </div>
                {index === 0 && <FaCheckCircle />}
              </button>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}

export default CourseDetail;

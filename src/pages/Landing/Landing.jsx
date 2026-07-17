import { useEffect, useState } from "react";
import {
  FaBars,
  FaTimes,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaUserGraduate,
  FaAward,
} from "react-icons/fa";

import logo from "../../assets/achievers-logo.png";

function Landing() {
  const [showWebsite, setShowWebsite] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWebsite(true);
    }, 2700);

    return () => clearTimeout(timer);
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="website">
      {/* Logo Splash Animation */}
      {!showWebsite && (
        <div className="splash-screen">
          <img
            src={logo}
            alt="Achievers Academy Logo"
            className="splash-logo"
          />
        </div>
      )}

      {/* Main Landing Page */}
      <div className={`main-website ${showWebsite ? "website-visible" : ""}`}>

        {/* Navbar */}
        <header className="navbar">
          <div className="navbar-container">
            <a href="#home" className="brand" onClick={closeMenu}>
              <img
                src={logo}
                alt="Achievers Academy"
                className="navbar-logo"
              />
            </a>

            <button
              className="menu-button"
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Open navigation menu"
            >
              {menuOpen ? <FaTimes /> : <FaBars />}
            </button>

            <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
              <a href="#home" onClick={closeMenu}>
                Home
              </a>

              <a href="#about" onClick={closeMenu}>
                About
              </a>

              <a href="#courses" onClick={closeMenu}>
                Courses
              </a>

              <a href="#faculty" onClick={closeMenu}>
                Faculty
              </a>

              <a href="#achievements" onClick={closeMenu}>
                Achievements
              </a>

              <a href="#contact" onClick={closeMenu}>
                Contact
              </a>

              <button className="login-btn" type="button">
                Login
              </button>
            </nav>
          </div>
        </header>

        <main>
          {/* Hero Section */}
          <section className="hero" id="home">
            <div className="hero-content">
              <p className="hero-badge">Admissions Open for 2026â€“27</p>

              <h1>
                Learn Today.
                <span> Achieve Tomorrow.</span>
              </h1>

              <p className="hero-description">
                Achievers Academy provides expert guidance, quality education
                and a focused learning environment to help every student
                achieve academic excellence.
              </p>

              <div className="hero-buttons">
                <a href="#courses" className="primary-btn">
                  Explore Courses
                </a>

                <a href="#contact" className="outline-btn">
                  Enquire Now
                </a>
              </div>

              <div className="hero-highlights">
                <div>
                  <strong>500+</strong>
                  <span>Students</span>
                </div>

                <div>
                  <strong>20+</strong>
                  <span>Expert Teachers</span>
                </div>

                <div>
                  <strong>95%</strong>
                  <span>Success Rate</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-card main-card">
                <FaGraduationCap />

                <h3>Shape Your Successful Future</h3>

                <p>
                  Learn with experienced faculty, regular tests and
                  personalised guidance.
                </p>
              </div>

              <div className="floating-card floating-card-one">
                <FaAward />
                Outstanding Results
              </div>

              <div className="floating-card floating-card-two">
                <FaChalkboardTeacher />
                Expert Faculty
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="section about-section" id="about">
            <div className="section-heading">
              <span>About Us</span>

              <h2>Building Strong Foundations for Student Success</h2>

              <p>
                We focus on conceptual clarity, disciplined learning and
                continuous improvement.
              </p>
            </div>

            <div className="about-grid">
              <div className="about-content">
                <h3>Welcome to Achievers Academy</h3>

                <p>
                  Achievers Academy is committed to helping students improve
                  their knowledge, confidence and academic performance through
                  structured teaching and individual attention.
                </p>

                <p>
                  Our experienced faculty members use practical teaching
                  methods, regular assessments and detailed performance
                  analysis to support every learner.
                </p>

                <a href="#contact" className="primary-btn">
                  Contact Academy
                </a>
              </div>

              <div className="about-features">
                <div className="feature-card">
                  <FaChalkboardTeacher />
                  <h4>Experienced Faculty</h4>
                  <p>Learn from qualified and supportive teachers.</p>
                </div>

                <div className="feature-card">
                  <FaUserGraduate />
                  <h4>Student-Focused Learning</h4>
                  <p>Individual guidance and progress tracking.</p>
                </div>

                <div className="feature-card">
                  <FaAward />
                  <h4>Regular Assessments</h4>
                  <p>Tests, feedback and detailed result analysis.</p>
                </div>

                <div className="feature-card">
                  <FaGraduationCap />
                  <h4>Strong Academic Support</h4>
                  <p>Notes, doubt-solving and structured preparation.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Courses Section */}
          <section className="section courses-section" id="courses">
            <div className="section-heading">
              <span>Our Courses</span>

              <h2>Choose the Right Course for Your Career</h2>

              <p>
                Expert guidance, structured learning, regular assessments and
                focused preparation for competitive entrance examinations.
              </p>
            </div>

            <div className="course-grid">
              <article className="course-card">
                <div className="course-icon">
                  <FaGraduationCap />
                </div>

                <h3>MHT-CET</h3>

<div className="course-meta">
  <span>⏳ 2 Year Program</span>
  <span>📘 PCM + PCB</span>
</div>

                <p>
                  Complete preparation for Engineering and Pharmacy entrance
                  examinations with Physics, Chemistry and Mathematics.
                </p>

                <ul className="course-features">
  <li>✔ Weekly Mock Tests</li>
  <li>✔ Personal Mentoring</li>
  <li>✔ Doubt Solving Sessions</li>
  <li>✔ Performance Analysis</li>
</ul>

<a href="#contact" className="course-btn">
                  Explore MHT-CET
                </a>
              </article>

              <article className="course-card featured-course">
                <div className="popular-label">Most Popular</div>

                <div className="course-icon">
                  <FaAward />
                </div>

                <h3>NEET</h3>

<div className="course-meta">
  <span>⏳ 2 Year Program</span>
  <span>🧬 PCB</span>
</div>

                <p>
                  Focused medical entrance preparation with comprehensive
                  coverage of Physics, Chemistry and Biology.
                </p>

                <ul className="course-features">
  <li>✔ Weekly Mock Tests</li>
  <li>✔ Personal Mentoring</li>
  <li>✔ Doubt Solving Sessions</li>
  <li>✔ Performance Analysis</li>
</ul>

<a href="#contact" className="course-btn">
                  Explore NEET
                </a>
              </article>

              <article className="course-card">
                <div className="course-icon">
                  <FaChalkboardTeacher />
                </div>

                <h3>JEE</h3>

<div className="course-meta">
  <span>⏳ 2 Year Program</span>
  <span>📐 PCM</span>
</div>

                <p>
                  Advanced preparation for JEE Main and JEE Advanced with
                  strong analytical and problem-solving practice.
                </p>

                <ul className="course-features">
  <li>✔ Weekly Mock Tests</li>
  <li>✔ Personal Mentoring</li>
  <li>✔ Doubt Solving Sessions</li>
  <li>✔ Performance Analysis</li>
</ul>

<a href="#contact" className="course-btn">
                  Explore JEE
                </a>
              </article>
            </div>
          </section>

          

          {/* Faculty Section */}
          <section className="section faculty-section" id="faculty">
            <div className="section-heading">
              <span>Our Faculty</span>

              <h2>Learn from Experienced Teachers</h2>

              <p>
                Dedicated faculty focused on student understanding and
                academic progress.
              </p>
            </div>

            <div className="faculty-grid">
              <article className="faculty-card">
                <div className="faculty-avatar">A</div>
                <h3>Faculty Name</h3>
                <p>Mathematics Expert</p>
                <span>8+ Years Experience</span>
              </article>

              <article className="faculty-card">
                <div className="faculty-avatar">B</div>
                <h3>Faculty Name</h3>
                <p>Science Expert</p>
                <span>7+ Years Experience</span>
              </article>

              <article className="faculty-card">
                <div className="faculty-avatar">C</div>
                <h3>Faculty Name</h3>
                <p>English Expert</p>
                <span>6+ Years Experience</span>
              </article>
            </div>
          </section>

          {/* Achievements Section */}
          <section className="achievement-section" id="achievements">
            <div className="achievement-grid">
              <div>
                <strong>5000+</strong>`r`n                <span>Students Mentored</span>
              </div>

              <div>
                <strong>50+</strong>`r`n                <span>Expert Faculty</span>
              </div>

              <div>
                <strong>98%</strong>`r`n                <span>Success Rate</span>
              </div>

              <div>
                <strong>15+</strong>`r`n                <span>Years of Excellence</span>
              </div>
            </div>
          </section>

          {/* Contact Section */}
          <section className="section contact-section" id="contact">
            <div className="section-heading">
              <span>Contact Us</span>

              <h2>Start Your Learning Journey Today</h2>

              <p>
                Send your enquiry and our academy team will contact you.
              </p>
            </div>

            <div className="contact-grid">
              <div className="contact-information">
                <h3>Achievers Academy</h3>

                <p>
                  Contact us for admission details, course information and
                  batch timings.
                </p>

                <div className="contact-item">
                  <FaPhoneAlt />
                  <div>
                    <strong>Phone</strong>
                    <span>+91 98765 43210</span>
                  </div>
                </div>

                <div className="contact-item">
                  <FaEnvelope />
                  <div>
                    <strong>Email</strong>
                    <span>achieversacademy@gmail.com</span>
                  </div>
                </div>

                <div className="contact-item">
                  <FaMapMarkerAlt />
                  <div>
                    <strong>Address</strong>
                    <span>Baramati, Maharashtra</span>
                  </div>
                </div>
              </div>

              <form
                className="contact-form"
                onSubmit={(event) => event.preventDefault()}
              >
                <div className="input-row">
                  <input type="text" placeholder="Student Name" required />
                  <input type="tel" placeholder="Mobile Number" required />
                </div>

                <div className="input-row">
                  <input type="email" placeholder="Email Address" />
                  <select defaultValue="">
                    <option value="" disabled>
                      Select Course
                    </option>
                    <option>MHT-CET</option>
                    <option>NEET</option>
                    <option>JEE</option>
                  </select>
                </div>

                <textarea
                  rows="5"
                  placeholder="Write your message"
                ></textarea>

                <button type="submit" className="primary-btn form-submit-btn">
                  Submit Enquiry
                </button>
              </form>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-container">
            <div className="footer-brand">
              <img src={logo} alt="Achievers Academy" />

              <p>
                Quality education, expert guidance and personalised support for
                every student.
              </p>
            </div>

            <div className="footer-column">
              <h3>Quick Links</h3>
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#courses">Courses</a>
              <a href="#contact">Contact</a>
            </div>

            <div className="footer-column">
              <h3>Contact</h3>
              <p>+91 98765 43210</p>
              <p>achieversacademy@gmail.com</p>
              <p>Baramati, Maharashtra</p>
            </div>
          </div>

          <div className="footer-bottom">
            Â© 2026 Achievers Academy. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Landing;






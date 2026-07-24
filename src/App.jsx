import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";

import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import StudentDashboard from "./pages/StudentDashboard/StudentDashboard";
import MyCourses from "./pages/MyCourses/MyCourses";
import CourseDetail from "./pages/CourseDetail/CourseDetail";
import Attendance from "./pages/Attendance/Attendance";
import StudentProfile from "./pages/StudentProfile/StudentProfile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/my-courses" element={<MyCourses />} />
        <Route path="/course/:courseName" element={<CourseDetail />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/student-profile" element={<StudentProfile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;





import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./App.css";

import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import StudentDashboard from "./pages/StudentDashboard/StudentDashboard";
import MyCourses from "./pages/MyCourses/MyCourses";
import CourseDetail from "./pages/CourseDetail/CourseDetail";
import Attendance from "./pages/Attendance/Attendance";
import StudentProfile from "./pages/StudentProfile/StudentProfile";
import Assignments from "./pages/Assignments/Assignments";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import FacultyDashboard from "./pages/FacultyDashboard/FacultyDashboard";
import SuperAdminDashboard from "./pages/SuperAdmin/SuperAdminDashboard";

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
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
        <Route
          path="/super-admin-dashboard"
          element={<SuperAdminDashboard />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
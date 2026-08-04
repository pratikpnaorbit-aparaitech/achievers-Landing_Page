<Route path="/super-admin-dashboard" element={<SuperAdminDashboard />} />
import { Routes, Route } from "react-router-dom";

function Home() {
  return <h1>Achievers Academy</h1>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  );
}

export default AppRoutes;
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../../context/authState";

const roleHome = {
  admin: "/admin",
  accountant: "/accountant",
  student: "/student",
  teacher: "/teacher",
};

function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="route-loader" role="status" aria-live="polite">
        <div className="route-loader-mark">A</div>
        <p>Loading your academy workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={roleHome[user.role] || "/"} replace />;
  }

  return children;
}

export default ProtectedRoute;

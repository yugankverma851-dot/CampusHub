import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-card">
          <div className="logo">
            <div className="logo-mark">C</div>
            <span>CampusHub</span>
          </div>
          <div className="auth-spinner" />
          <p>Verifying staff authorizations…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const role = String(user.role || "").toLowerCase();
  const isAuthorized = role === "staff" || role === "admin";

  if (!isAuthorized) {
    return <Navigate to="/dashboard" replace />;
  }

  return children ? children : <Outlet />;
}

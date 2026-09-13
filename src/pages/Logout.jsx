import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Logout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    signOut().finally(() => {
      if (active) {
        navigate("/login", { replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [signOut, navigate]);

  return (
    <div className="auth-loading-screen">
      <div className="auth-loading-card">
        <div className="logo">
          <div className="logo-mark">C</div>
          <span>CampusHub</span>
        </div>
        <div className="auth-spinner" />
        <p>Signing out of CampusHub…</p>
      </div>
    </div>
  );
}

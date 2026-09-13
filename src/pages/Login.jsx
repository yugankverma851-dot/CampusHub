import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle, Compass, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signIn, signInDemo, user, loading: authLoading, supabaseEnabled } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // If already logged in, redirect immediately
  if (!authLoading && user) {
    navigate(from, { replace: true });
    return null;
  }

  function validate() {
    if (!email.trim()) {
      setError("Please enter your university or campus email address.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address (e.g., student@university.edu).");
      return false;
    }
    if (!password) {
      setError("Please enter your password.");
      return false;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!validate()) return;

    if (!supabaseEnabled) {
      setError("Supabase backend is not configured in this environment. You can explore CampusHub instantly using Demo Mode below.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err?.message || "Failed to sign in. Please check your credentials.";
      if (msg.includes("Invalid login credentials")) {
        setError("Invalid email or password. Please verify your credentials or sign up for an account.");
      } else if (msg.includes("Email not confirmed")) {
        setError("Your email address has not been confirmed yet. Please check your inbox.");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleDemoAccess() {
    signInDemo();
    navigate("/dashboard", { replace: true });
  }

  return (
    <main className="auth-page">
      <div className="auth-container">
        <header className="auth-header">
          <Link to="/" className="auth-back-link">
            <ArrowLeft size={16} /> Back to CampusHub
          </Link>
          <div className="logo auth-logo">
            <div className="logo-mark">C</div>
            <span>CampusHub</span>
          </div>
        </header>

        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="badge">
            <span className="badge-dot" />
            CAMPUS ACCESS · SECURE AUTH
          </div>

          <h1>Welcome back</h1>
          <p className="auth-subtitle">Sign in to access your campus dashboard, events, and community updates.</p>

          {error && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={18} />
              <div>
                <strong>Authentication notice</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Campus Email</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@university.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <div className="form-group-label-row">
                <label htmlFor="login-password">Password</label>
              </div>
              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="primary-btn auth-submit-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="auth-btn-spinner" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="secondary-btn demo-access-btn"
            onClick={handleDemoAccess}
            disabled={submitting}
          >
            <Compass size={18} />
            Explore in Demo Mode
          </button>

          <footer className="auth-footer">
            <p>
              Don’t have an account yet?{" "}
              <Link to="/signup" className="auth-action-link">
                Create one now
              </Link>
            </p>
          </footer>
        </motion.div>

        <div className="auth-trust-notice">
          <span>
            <CheckCircle2 size={14} /> Official Campus Network Access
          </span>
          <span>·</span>
          <span>Row-Level Security Protected</span>
        </div>
      </div>
    </main>
  );
}

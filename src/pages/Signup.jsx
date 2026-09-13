import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, Compass } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signUp, signInDemo, user, loading: authLoading, supabaseEnabled } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState("");

  if (!authLoading && user) {
    navigate("/dashboard", { replace: true });
    return null;
  }

  function validate() {
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return false;
    }
    if (!email.trim()) {
      setError("Please enter your campus email address.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address (e.g., student@university.edu).");
      return false;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return false;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessInfo("");

    if (!validate()) return;

    if (!supabaseEnabled) {
      setError("Supabase backend is not configured in this environment. You can explore CampusHub immediately in Demo Mode below.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      // If user session is created immediately (no email confirmation needed)
      if (data?.session) {
        navigate("/dashboard", { replace: true });
      } else {
        setSuccessInfo(
          "Your account has been registered! A confirmation link was sent to your email. You can now sign in once confirmed."
        );
      }
    } catch (err) {
      const msg = err?.message || "Failed to create account. Please try again.";
      if (msg.includes("User already registered")) {
        setError("An account with this email already exists. Try signing in instead.");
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
            JOIN CAMPUSHUB · NEW STUDENT ACCOUNT
          </div>

          <h1>Create your account</h1>
          <p className="auth-subtitle">Get connected with student events, lost & found, and campus facilities.</p>

          {error && (
            <div className="auth-error-banner" role="alert">
              <AlertCircle size={18} />
              <div>
                <strong>Registration issue</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {successInfo && (
            <div className="auth-success-banner" role="status">
              <CheckCircle2 size={18} />
              <div>
                <strong>Account created successfully</strong>
                <p>{successInfo}</p>
                <Link to="/login" className="auth-success-login-link">
                  Proceed to Sign In &rarr;
                </Link>
              </div>
            </div>
          )}

          {!successInfo && (
            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <div className="form-group">
                <label htmlFor="signup-name">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Jordan Lee"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (error) setError("");
                  }}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="signup-email">Campus Email</label>
                <input
                  id="signup-email"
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
                <label htmlFor="signup-password">Password (min. 6 characters)</label>
                <div className="password-input-wrapper">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a secure password"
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

              <div className="form-group">
                <label htmlFor="signup-confirm-password">Confirm Password</label>
                <div className="password-input-wrapper">
                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError("");
                    }}
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="primary-btn auth-submit-btn" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="auth-btn-spinner" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create account <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          )}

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
              Already have an account?{" "}
              <Link to="/login" className="auth-action-link">
                Sign in here
              </Link>
            </p>
          </footer>
        </motion.div>

        <div className="auth-trust-notice">
          <span>
            <CheckCircle2 size={14} /> Student Privacy Guaranteed
          </span>
          <span>·</span>
          <span>Row-Level Security Protected</span>
        </div>
      </div>
    </main>
  );
}

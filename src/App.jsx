import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Search, ShieldCheck } from "lucide-react";
import Shell from "./components/Shell";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider } from "./data/AppData";
import Dashboard from "./pages/Dashboard";
import ActivityPage from "./pages/ActivityPage";
import SettingsPage from "./pages/SettingsPage";
import ProfilePage from "./pages/ProfilePage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Logout from "./pages/Logout";
import { EventsPage, LostFoundPage, IssuePage } from "./pages/Workflows";
import AdminPage from "./pages/AdminPage";
import AdminRoute from "./components/AdminRoute";
import CampusMapPage from "./pages/CampusMapPage";
import "./App.css";
import "./dashboard.css";

function App() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isReduced = localStorage.getItem("campushub_reduced_motion") === "true";
      document.documentElement.classList.toggle("reduced-motion", isReduced);
      const isHighContrast = localStorage.getItem("campushub_high_contrast_focus") === "true";
      document.documentElement.classList.toggle("enhanced-focus", isHighContrast);
    }
  }, []);

  return (
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/logout" element={<Logout />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Shell />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/lost-found" element={<LostFoundPage />} />
                <Route path="/report-issue" element={<IssuePage />} />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminPage />
                    </AdminRoute>
                  }
                />
                <Route path="/activity" element={<ActivityPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/dashboard/campus-map" element={<CampusMapPage />} />
              </Route>
            </Route>

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
  );
}

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  function seeHowItWorks() {
    document.getElementById("features")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="app">
      <nav className="navbar">
        <div className="logo">
          <div className="logo-mark">C</div>
          <span>CampusHub</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#features">Events</a>
          <a href="#features">About</a>
        </div>
        {user ? (
          <button type="button" className="login-btn" onClick={() => navigate("/dashboard")}>
            Dashboard &rarr;
          </button>
        ) : (
          <button type="button" className="login-btn" onClick={() => navigate("/login")}>
            Sign in
          </button>
        )}
      </nav>
      <section className="hero">
        <div className="hero-content">
          <div className="badge">
            <span className="badge-dot" />
            Built for campus life
          </div>
          <h1>
            Your campus.
            <br />
            <span>One place.</span>
          </h1>
          <p>Discover events, report issues, find lost items, and stay connected with everything happening on campus.</p>
          <div className="hero-buttons">
            <button type="button" className="primary-btn" onClick={() => navigate("/dashboard")}>
              Explore CampusHub <ArrowRight size={18} />
            </button>
            <button type="button" className="secondary-btn" onClick={seeHowItWorks}>
              See how it works
            </button>
          </div>
        </div>
        <div className="hero-card">
          <div className="card-top">
            <div>
              <small>Good morning 👋</small>
              <h3>Campus Overview</h3>
            </div>
            <div className="avatar">{user ? user.initials : "C"}</div>
          </div>
          <div className="stats">
            <Stat icon={<CalendarDays size={20} />} value="12" label="Upcoming events" />
            <Stat icon={<Search size={20} />} value="24" label="Lost & found" />
            <Stat icon={<ShieldCheck size={20} />} value="98%" label="Issues resolved" />
          </div>
        </div>
      </section>
      <section className="features" id="features">
        <div className="section-heading">
          <small>EVERYTHING CONNECTED</small>
          <h2>Made for everyday campus life.</h2>
        </div>
        <div className="feature-grid">
          <Feature icon={<CalendarDays />} title="Campus Events" text="Never miss an event, workshop, competition or club activity." />
          <Feature icon={<Search />} title="Lost & Found" text="Help students find their belongings faster and easier." />
          <Feature icon={<ShieldCheck />} title="Report Issues" text="Report campus problems and track their resolution." />
        </div>
      </section>
    </main>
  );
}

function Stat(props) {
  return (
    <div className="stat-card">
      {props.icon}
      <strong>{props.value}</strong>
      <span>{props.label}</span>
    </div>
  );
}

function Feature(props) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{props.icon}</div>
      <h3>{props.title}</h3>
      <p>{props.text}</p>
      <ArrowRight size={18} />
    </div>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <small>404</small>
      <h1>Page not found</h1>
      <p>This CampusHub destination does not exist.</p>
    </main>
  );
}

export default App;

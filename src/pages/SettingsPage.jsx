import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Sliders,
  Bell,
  Volume2,
  Palette,
  User,
  Check,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card, Badge } from "../components/ui";
import { useData } from "../data/AppData";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // AudioContext blocked or unsupported
  }
}

export default function SettingsPage() {
  const { user } = useData();

  // 1. Accessibility: Reduced Motion
  const [reducedMotion, setReducedMotion] = useState(() => {
    const saved = localStorage.getItem("campushub_reduced_motion");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // 2. Accessibility: High Contrast Focus
  const [highContrastFocus, setHighContrastFocus] = useState(() => {
    return localStorage.getItem("campushub_high_contrast_focus") === "true";
  });

  // 3. Notification Preferences (Client-side)
  const [notifPrefs, setNotifPrefs] = useState(() => {
    const saved = localStorage.getItem("campushub_notif_prefs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    return {
      events: true,
      issues: true,
      lostFound: true,
      sound: false,
    };
  });

  // 4. UI feedback states
  const [saveStatus, setSaveStatus] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  // Apply Reduced Motion to DOM
  useEffect(() => {
    localStorage.setItem("campushub_reduced_motion", String(reducedMotion));
    document.documentElement.classList.toggle("reduced-motion", reducedMotion);
  }, [reducedMotion]);

  // Apply High Contrast Focus to DOM
  useEffect(() => {
    localStorage.setItem("campushub_high_contrast_focus", String(highContrastFocus));
    document.documentElement.classList.toggle("enhanced-focus", highContrastFocus);
  }, [highContrastFocus]);

  // Save Notification Preferences
  function toggleNotifPref(key) {
    setNotifPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("campushub_notif_prefs", JSON.stringify(next));
      setSaveStatus("Saved to this device");
      setTimeout(() => setSaveStatus(""), 2200);
      return next;
    });
  }

  function handleTestSound() {
    playChime();
  }

  function handleResetPreferences() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }

    localStorage.removeItem("campushub_reduced_motion");
    localStorage.removeItem("campushub_high_contrast_focus");
    localStorage.removeItem("campushub_notif_prefs");

    setReducedMotion(false);
    setHighContrastFocus(false);
    setNotifPrefs({
      events: true,
      issues: true,
      lostFound: true,
      sound: false,
    });

    setConfirmReset(false);
    setSaveStatus("Preferences reset to defaults");
    setTimeout(() => setSaveStatus(""), 2500);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="settings-page-container"
    >
      {/* Header */}
      <div className="heading">
        <div>
          <small>DEVICE &amp; CLIENT PREFERENCES</small>
          <h1>Settings</h1>
          <p>Configure accessibility options, local in-app alert filters, and interface preferences on this device.</p>
        </div>

        {saveStatus && (
          <div className="settings-saved-toast">
            <Check size={14} />
            <span>{saveStatus}</span>
          </div>
        )}
      </div>

      <div className="settings-grid">
        {/* SECTION 1: Accessibility & Motion */}
        <Card className="settings-card">
          <div className="settings-card-header">
            <div className="settings-header-icon-wrap accessibility-icon">
              <Sliders size={18} />
            </div>
            <div>
              <h2>Accessibility &amp; Motion</h2>
              <p>Adjust visual motion effects and contrast according to your needs.</p>
            </div>
            <span className="settings-storage-pill">Local Preference</span>
          </div>

          <div className="settings-items-list">
            {/* Reduced Motion Switch */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <strong>Reduced Motion</strong>
                <p>Disables continuous animations, slide transitions, and bouncing elements for a calmer display.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                className={`toggle-switch ${reducedMotion ? "active" : ""}`}
                onClick={() => setReducedMotion(!reducedMotion)}
              >
                <span className="toggle-handle" />
              </button>
            </div>

            {/* High Contrast Focus */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <strong>Enhanced Focus Rings</strong>
                <p>Displays prominent high-contrast outlines on clickable elements and active input fields.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={highContrastFocus}
                className={`toggle-switch ${highContrastFocus ? "active" : ""}`}
                onClick={() => setHighContrastFocus(!highContrastFocus)}
              >
                <span className="toggle-handle" />
              </button>
            </div>
          </div>
        </Card>

        {/* SECTION 2: Notification Preferences */}
        <Card className="settings-card">
          <div className="settings-card-header">
            <div className="settings-header-icon-wrap notif-icon">
              <Bell size={18} />
            </div>
            <div>
              <h2>In-App Notifications</h2>
              <p>Choose which campus activities trigger in-app alerts and sounds.</p>
            </div>
            <span className="settings-storage-pill">Local Preference</span>
          </div>

          <div className="settings-items-list">
            {/* Event Alerts */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <strong>Upcoming Event Reminders</strong>
                <p>Receive in-app alerts for events you’ve RSVP’d to and upcoming campus gatherings.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifPrefs.events}
                className={`toggle-switch ${notifPrefs.events ? "active" : ""}`}
                onClick={() => toggleNotifPref("events")}
              >
                <span className="toggle-handle" />
              </button>
            </div>

            {/* Issue Updates */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <strong>Facilities Status Updates</strong>
                <p>Instant alerts when technicians or staff acknowledge, work on, or resolve your reported issues.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifPrefs.issues}
                className={`toggle-switch ${notifPrefs.issues ? "active" : ""}`}
                onClick={() => toggleNotifPref("issues")}
              >
                <span className="toggle-handle" />
              </button>
            </div>

            {/* Lost & Found */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <strong>Lost &amp; Found Community Activity</strong>
                <p>Get notified when items are posted in high-traffic campus zones or claimed on the board.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifPrefs.lostFound}
                className={`toggle-switch ${notifPrefs.lostFound ? "active" : ""}`}
                onClick={() => toggleNotifPref("lostFound")}
              >
                <span className="toggle-handle" />
              </button>
            </div>

            {/* Audio Chime */}
            <div className="settings-item-row">
              <div className="settings-item-info">
                <div className="sound-label-row">
                  <strong>Notification Chime</strong>
                  <button
                    type="button"
                    className="test-sound-btn"
                    onClick={handleTestSound}
                    title="Play test chime"
                  >
                    <Volume2 size={13} /> Test sound
                  </button>
                </div>
                <p>Play a gentle auditory chime when new in-app alerts are received.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notifPrefs.sound}
                className={`toggle-switch ${notifPrefs.sound ? "active" : ""}`}
                onClick={() => toggleNotifPref("sound")}
              >
                <span className="toggle-handle" />
              </button>
            </div>
          </div>
        </Card>

        {/* SECTION 3: Appearance & University Standards */}
        <Card className="settings-card">
          <div className="settings-card-header">
            <div className="settings-header-icon-wrap theme-icon">
              <Palette size={18} />
            </div>
            <div>
              <h2>Theme &amp; Appearance</h2>
              <p>CampusHub visual standards and institutional color theme.</p>
            </div>
          </div>

          <div className="theme-info-box">
            <div className="theme-current-row">
              <div className="theme-preview-pill">
                <span className="theme-swatch blue" />
                <span className="theme-swatch white" />
                <strong>University Standard Light</strong>
              </div>
              <Badge className="badge-status-resolved">Active Theme</Badge>
            </div>
            <p className="theme-explanation-text">
              CampusHub follows institutional visual accessibility standards and high-contrast color schemes.
              Dark theme support requires an organization-wide color token refactor and is planned for an upcoming release.
            </p>
          </div>
        </Card>

        {/* SECTION 4: Active Session & Account Summary */}
        <Card className="settings-card">
          <div className="settings-card-header">
            <div className="settings-header-icon-wrap profile-icon">
              <User size={18} />
            </div>
            <div>
              <h2>Active Account</h2>
              <p>Current logged-in identity and campus credentials.</p>
            </div>
          </div>

          <div className="account-overview-box">
            <div className="account-avatar-large">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName} className="account-avatar-img" />
              ) : (
                <span>{user?.initials || "ST"}</span>
              )}
            </div>

            <div className="account-meta">
              <div className="account-name-row">
                <h3>{user?.fullName || "Alex Rivera"}</h3>
                <Badge className="badge-role-pill">{user?.role || "Student"}</Badge>
              </div>
              <p>{user?.email || "student.demo@campushub.edu"}</p>
              <small>{user?.program || "Computer Science · Year 3"}</small>
            </div>

            <div className="account-actions-col">
              <Link to="/profile" className="account-manage-btn">
                Manage Profile <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        </Card>

        {/* SECTION 5: Storage & Reset */}
        <Card className="settings-card reset-card">
          <div className="settings-card-header">
            <div className="settings-header-icon-wrap reset-icon">
              <RotateCcw size={18} />
            </div>
            <div>
              <h2>Device Storage &amp; Reset</h2>
              <p>Clear local browser preferences without affecting your database records.</p>
            </div>
          </div>

          <div className="reset-content-row">
            <p className="reset-desc">
              Resets locally cached motion settings, sound alerts, and filter states on this computer back to defaults.
            </p>

            <button
              type="button"
              className={`reset-btn ${confirmReset ? "confirm" : ""}`}
              onClick={handleResetPreferences}
            >
              <RotateCcw size={14} />
              {confirmReset ? "Click again to confirm" : "Reset Local Preferences"}
            </button>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

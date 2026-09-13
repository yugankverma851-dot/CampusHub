import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, GraduationCap, Shield, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, Button, Badge } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useData } from "../data/AppData";

function ProfileForm({ user, updateProfile }) {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [program, setProgram] = useState(user?.program || "Computer Science · Year 3");
  const [role, setRole] = useState(user?.role || "Student");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Please provide your full name.");
      return;
    }

    setSaving(true);
    setError("");
    setSaved(false);

    try {
      await updateProfile({
        full_name: fullName.trim(),
        program: program.trim(),
        role: role.toLowerCase(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err?.message || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="profile-edit-card">
      <h2>Edit Information</h2>
      <p className="profile-edit-sub">Keep your profile details up to date for campus events and reports.</p>

      {error && (
        <div className="auth-error-banner" role="alert">
          <AlertCircle size={18} />
          <p>{error}</p>
        </div>
      )}

      {saved && (
        <div className="auth-success-banner" role="status">
          <CheckCircle2 size={18} />
          <p>Profile updated successfully!</p>
        </div>
      )}

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="profile-fullname">
            <User size={15} /> Full Name
          </label>
          <input
            id="profile-fullname"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            disabled={saving}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="profile-email">
            <Mail size={15} /> Campus Email
          </label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || "student.demo@campushub.edu"}
            disabled
            title="Campus email is managed by your university directory."
          />
          <span className="profile-hint">Email address is linked to your institutional login.</span>
        </div>

        <div className="form-group">
          <label htmlFor="profile-program">
            <GraduationCap size={15} /> Academic Program / Major
          </label>
          <input
            id="profile-program"
            type="text"
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            placeholder="e.g. Computer Science · Year 3"
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label htmlFor="profile-role">
            <Shield size={15} /> Campus Role
          </label>
          <select
            id="profile-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={saving}
          >
            <option value="Student">Student</option>
            <option value="Graduate">Graduate Student</option>
            <option value="Faculty">Faculty / Staff</option>
          </select>
        </div>

        <Button type="submit" disabled={saving} className="profile-save-btn">
          <Save size={16} />
          {saving ? "Saving changes…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}

export default function ProfilePage() {
  const { user, updateProfile, setAvatarUrl, isDemo } = useAuth();
  const { setAvatar: appSetAvatar } = useData();

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarUrl(file);
      appSetAvatar(file);
      e.target.value = "";
    }
  }

  if (!user) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="heading">
        <div>
          <small>STUDENT PROFILE</small>
          <h1>Your Campus Profile</h1>
          <p>Manage your campus identity, academic affiliation, and preferences.</p>
        </div>
        {isDemo && <Badge className="profile-demo-badge">Demo Account</Badge>}
      </div>

      <div className="profile-layout">
        {/* Profile Card Summary */}
        <Card className="profile-card-summary">
          <div className="profile-summary-head">
            <label className="avatar-control profile-avatar-large" title="Change photo">
              <input type="file" accept="image/*" aria-label="Upload profile photo" onChange={handlePhotoChange} />
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" className="avatar-image-large" />
              ) : (
                <b className="avatar-initials-large">{user.initials}</b>
              )}
            </label>
            <div>
              <h2>{user.fullName}</h2>
              <p className="profile-program-label">{user.program}</p>
              <Badge>{user.role}</Badge>
            </div>
          </div>

          <div className="profile-meta-list">
            <div className="profile-meta-item">
              <Mail size={16} />
              <div>
                <small>Email</small>
                <strong>{user.email || "student.demo@campushub.edu"}</strong>
              </div>
            </div>
            <div className="profile-meta-item">
              <GraduationCap size={16} />
              <div>
                <small>Program</small>
                <strong>{user.program}</strong>
              </div>
            </div>
            <div className="profile-meta-item">
              <Shield size={16} />
              <div>
                <small>Campus Status</small>
                <strong>Active · Good Standing</strong>
              </div>
            </div>
          </div>
        </Card>

        {/* Profile Edit Form */}
        <ProfileForm
          key={`${user.id}-${user.fullName}-${user.program}-${user.role}`}
          user={user}
          updateProfile={updateProfile}
        />
      </div>
    </motion.div>
  );
}

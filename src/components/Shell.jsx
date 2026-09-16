import { useMemo, useState, useRef, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  MapPin,
  Flag,
  Activity,
  UserRound,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Check,
  ShieldCheck,
} from "lucide-react";
import { useData } from "../data/AppData";

export default function Shell() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const notesRef = useRef(null);
  const navigate = useNavigate();
  const {
    events,
    items: lostItems,
    issues,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    user,
    loading,
    error,
    demoMode,
    setAvatar,
  } = useData();

  useEffect(() => {
    function handleClickOutside(event) {
      if (notesRef.current && !notesRef.current.contains(event.target)) {
        setNotesOpen(false);
      }
    }
    if (notesOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notesOpen]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return [
      ...events
        .filter((event) => event.title.toLowerCase().includes(q))
        .map((event) => ({ id: `event-${event.id}`, label: event.title, hint: "Event", to: "/events" })),
      ...lostItems
        .filter((item) => item.name.toLowerCase().includes(q))
        .map((item) => ({ id: `item-${item.id}`, label: item.name, hint: "Lost & Found", to: "/lost-found" })),
      ...issues
        .filter((issue) => `${issue.category} ${issue.location}`.toLowerCase().includes(q))
        .map((issue) => ({ id: `issue-${issue.id}`, label: `${issue.category} · ${issue.location}`, hint: "Issue", to: "/report-issue" })),
    ].slice(0, 8);
  }, [query, events, lostItems, issues]);

  const isStaffOrAdmin = useMemo(() => {
    const role = String(user?.role || "").toLowerCase();
    return role === "staff" || role === "admin";
  }, [user]);

  const navItems = useMemo(() => {
    const base = [
      ["Dashboard", "/dashboard", LayoutDashboard],
      ["Events", "/events", CalendarDays],
      ["Lost & Found", "/lost-found", MapPin],
      ["Report issue", "/report-issue", Flag],
    ];

    if (isStaffOrAdmin) {
      base.push(["Admin", "/admin", ShieldCheck]);
    }

    base.push(
      ["My activity", "/activity", Activity],
      ["Profile", "/profile", UserRound],
      ["Settings", "/settings", Settings],
      ["Log out", "/logout", LogOut],
    );

    return base;
  }, [isStaffOrAdmin]);

  function onSearchSubmit(event) {
    event.preventDefault();
    setSearchOpen(true);
  }

  function go(to) {
    setSearchOpen(false);
    setQuery("");
    navigate(to);
  }

  return (
    <div className="shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <b>C</b>
          <span>CampusHub</span>
          <button type="button" onClick={() => setOpen(false)}>
            <X />
          </button>
        </div>
        {navItems.map(([label, path, Icon]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/dashboard"}
            onClick={() => setOpen(false)}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </aside>
      {open && <button type="button" className="backdrop" onClick={() => setOpen(false)} />}
      <div className="main">
        <header>
          <button type="button" className="hamb" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <form className="header-search" onSubmit={onSearchSubmit}>
            <label>
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 150)}
                placeholder="Search CampusHub"
                aria-label="Search events, items, and issues"
              />
            </label>
            {searchOpen && (
              <div className="header-panel">
                {query.trim().length < 2 && <p>Type at least 2 characters to search this demo.</p>}
                {query.trim().length >= 2 && !results.length && <p>No matches in events, lost & found, or issues.</p>}
                {results.map((result) => (
                  <button type="button" key={result.id} onMouseDown={() => go(result.to)}>
                    <strong>{result.label}</strong>
                    <small>{result.hint}</small>
                  </button>
                ))}
              </div>
            )}
          </form>
          <div>
            <div className="header-pop" ref={notesRef}>
              <button
                type="button"
                className="bell"
                aria-label={
                  unreadNotificationCount
                    ? `${unreadNotificationCount} unread notifications`
                    : "Notifications"
                }
                onClick={() => setNotesOpen((value) => !value)}
              >
                <Bell size={20} />
                {unreadNotificationCount > 0 && (
                  <span className="bell-dot">
                    {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
                  </span>
                )}
              </button>

              {notesOpen && (
                <div className="header-panel notes-panel">
                  <div className="notes-header">
                    <div className="notes-title-wrap">
                      <strong>Notifications</strong>
                      {unreadNotificationCount > 0 && (
                        <span className="notes-badge">{unreadNotificationCount} new</span>
                      )}
                    </div>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        className="notes-action-btn"
                        onClick={() => markAllNotificationsRead()}
                        title="Mark all notifications as read"
                      >
                        <Check size={14} /> Mark all read
                      </button>
                    )}
                  </div>

                  {demoMode && (
                    <p className="notes-demo-notice">Demo mode · Local notifications simulation</p>
                  )}

                  <div className="notes-list">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <button
                          type="button"
                          key={notif.id}
                          className={`note-row ${notif.read ? "read" : "unread"}`}
                          onClick={() => {
                            if (!notif.read) markNotificationRead(notif.id);
                          }}
                        >
                          <span className={`note-status-dot ${notif.read ? "read" : "unread"}`} />
                          <div className="note-content">
                            <div className="note-top-row">
                              <strong>{notif.title}</strong>
                              <small>{notif.time}</small>
                            </div>
                            {notif.message && <p>{notif.message}</p>}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="notes-empty-state">
                        <Bell size={22} />
                        <p>No notifications yet.</p>
                        <small>You're all caught up!</small>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            <div className="user">
              <label className="avatar-control" title="Change profile photo (stays on this device)">
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Change profile photo"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setAvatar(file);
                    event.target.value = "";
                  }}
                />
                {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="avatar-image" /> : <b>{user?.initials || "U"}</b>}
              </label>
              <NavLink to="/profile">
                <span>
                  <strong>{user?.fullName || "Campus User"}</strong>
                  <small>{user?.role || "Student"}</small>
                </span>
              </NavLink>
            </div>
          </div>
        </header>
        {(loading || error || demoMode) && (
          <div className={`status-bar${error ? " error" : ""}`}>
            {loading && "Refreshing campus data…"}
            {!loading && error}
            {!loading && !error && demoMode && "Demo mode — changes stay on this device."}
          </div>
        )}
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

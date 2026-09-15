import { motion } from "framer-motion";
import { CalendarDays, Search, Flag, Bell, MapPin, ArrowUpRight, Ticket, CheckCircle2, Clock3, Users } from "lucide-react";
import { Link } from "react-router-dom";
import CampusScene from "../components/CampusScene";
import { Card, Badge } from "../components/ui";
import { useData } from "../data/AppData";

function pad(value) {
  return String(value).padStart(2, "0");
}

function statusClass(status) {
  return String(status || "").toLowerCase().replace(/\s+/g, "-");
}

function greeting(date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { events, items, issues, updates, unreadNotificationCount, user, rsvp, setAvatar } = useData();
  const now = new Date();
  const openIssues = issues.filter((issue) => statusClass(issue.status) !== "resolved");

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <header className="dash-header">
        <div>
          <p className="eyebrow">
            {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}
          </p>
          <h1>
            {greeting(now)}, {user.firstName} <span>✦</span>
          </h1>
          <p>Everything you need for a more connected campus day.</p>
        </div>
        <div className="dash-profile">
          <div>
            <strong>{user.fullName}</strong>
            <small>{user.program}</small>
          </div>
          <Avatar user={user} onPick={setAvatar} />
        </div>
      </header>
      <div className="stats-grid">
        <Stat icon={<CalendarDays />} value={pad(events.length)} title="Upcoming events" detail={events.length ? "From your campus calendar" : "None listed yet"} />
        <Stat icon={<Search />} value={pad(items.length)} title="Lost & Found" detail={items.length ? "Recent campus items" : "No items yet"} />
        <Stat icon={<Flag />} value={pad(openIssues.length)} title="Open issues" detail={openIssues.length ? "Under review" : "All clear"} />
        <Stat icon={<Bell />} value={pad(unreadNotificationCount ?? 0)} title="Notifications" detail={unreadNotificationCount ? `${unreadNotificationCount} unread` : "You're up to date"} />
      </div>
      <div className="dashboard-columns">
        <section className="wide-stack">
          <Card>
            <SectionTitle label="CAMPUS MAP" title="Explore the demo campus" link="/dashboard/campus-map" />
            <p className="map-note">Interactive concept view — procedural buildings, not a representation of actual campus buildings.</p>
            <CampusScene />
          </Card>
          <Card>
            <SectionTitle label="UPCOMING" title="Events for you" link="/events" />
            <div className="event-grid">
              {events.slice(0, 4).map((event) => (
                <article className="event-card" key={event.id}>
                  <Badge>{event.category}</Badge>
                  <h3>{event.title}</h3>
                  <p>
                    <Clock3 /> {event.date} · {event.time}
                  </p>
                  <p>
                    <MapPin /> {event.location}
                  </p>
                  <p>
                    <Users size={14} /> {event.rsvpCount || 0} attending
                  </p>
                  <button className="rsvp" type="button" onClick={() => rsvp(event.id)}>
                    {event.rsvp ? "RSVP confirmed" : "RSVP"} <ArrowUpRight size={15} />
                  </button>
                </article>
              ))}
            </div>
            {!events.length && (
              <p className="map-note">No upcoming events scheduled right now.</p>
            )}
          </Card>
          <Card>
            <SectionTitle label="LOST & FOUND" title="Recent items" link="/lost-found" />
            {items.slice(0, 3).map((item) => (
              <div className="detail-row" key={item.id}>
                <span className={`item-icon ${item.type.toLowerCase()}`}>
                  {item.type === "Found" ? <CheckCircle2 /> : <Search />}
                </span>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.location} · {item.date}
                  </p>
                </div>
                <div className="item-badges-row">
                  <Badge className={item.type === "Found" ? "badge-found" : "badge-lost"}>{item.type}</Badge>
                  {item.isClaimed && <Badge className="badge-claimed">Claimed</Badge>}
                </div>
                <Link className="row-action" to="/lost-found">
                  View
                </Link>
              </div>
            ))}
            {!items.length && <p className="map-note">No lost or found items reported yet.</p>}
          </Card>
        </section>
        <aside className="side-stack">
          <Card>
            <SectionTitle label="CAMPUS ACTIVITY" title="Stay in the loop" />
            {updates.map((update) => (
              <div className="update" key={update.id}>
                <div>
                  <strong>{update.title}</strong>
                  <p>{update.time}</p>
                </div>
                <Badge className={update.badgeClass}>{update.level}</Badge>
              </div>
            ))}
            {!updates.length && (
              <p className="map-note">No recent campus activity yet.</p>
            )}
          </Card>
          <Card>
            <SectionTitle label="ISSUE STATUS" title="Your campus reports" link="/report-issue" />
            {issues.slice(0, 3).map((issue) => (
              <div className="detail-row issue-row" key={issue.id}>
                <span className={`status-dot ${statusClass(issue.status)}`} />
                <div>
                  <strong>{issue.title || `${issue.category} Report`}</strong>
                  <p>{issue.location} · {issue.created}</p>
                </div>
                <Badge>{issue.status}</Badge>
              </div>
            ))}
            {!issues.length && <p className="map-note">No campus reports submitted yet.</p>}
          </Card>
          <Card className="quick">
            <p className="eyebrow">QUICK ACTIONS</p>
            <h2>Take the next step</h2>
            <Link to="/events">
              <Ticket />
              Find an event <ArrowUpRight />
            </Link>
            <Link to="/report-issue">
              <Flag />
              Report an issue <ArrowUpRight />
            </Link>
            <Link to="/lost-found">
              <Search />
              Post lost item <ArrowUpRight />
            </Link>
            <Link to="/dashboard/campus-map">
              <MapPin />
              Open campus map <ArrowUpRight />
            </Link>
          </Card>
        </aside>
      </div>
    </motion.div>
  );
}

function Avatar({ user, onPick }) {
  const content = user.avatarUrl ? <img className="avatar-image" src={user.avatarUrl} alt="" /> : <b>{user.initials}</b>;
  if (!onPick) return content;
  return (
    <label className="avatar-control" title="Change profile photo (stays on this device)">
      <input
        type="file"
        accept="image/*"
        aria-label="Change profile photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          event.target.value = "";
        }}
      />
      {content}
    </label>
  );
}

function Stat({ icon, value, title, detail }) {
  return (
    <Card>
      <div className="stat">
        <i>{icon}</i>
        <strong>{value}</strong>
        <h3>{title}</h3>
        <p>{detail}</p>
      </div>
    </Card>
  );
}

function SectionTitle({ label, title, link }) {
  return (
    <div className="section-title">
      <div>
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
      </div>
      {link && (
        <Link to={link}>
          View all <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}

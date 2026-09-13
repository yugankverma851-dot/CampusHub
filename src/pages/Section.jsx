import { motion } from "framer-motion";
import { Sparkles, CheckCircle2, Search, CalendarDays, ArrowRight, Flag } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, Empty, Button, Badge } from "../components/ui";
import { useData } from "../data/AppData";

function priorityClass(priority) {
  const p = String(priority || "").toLowerCase();
  if (p === "high") return "badge-priority-high";
  if (p === "low") return "badge-priority-low";
  return "badge-priority-medium";
}

function issueStatusClass(status) {
  const s = String(status || "").toLowerCase().replace(/\s+/g, "-");
  if (s === "resolved") return "badge-status-resolved";
  if (s === "in-progress") return "badge-status-progress";
  return "badge-status-open";
}

export default function Section({ title }) {
  const { myItems, events, issues, user } = useData();

  if (title === "My activity") {
    const myRsvps = events.filter((e) => e.rsvp);

    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="heading">
          <div>
            <small>CAMPUSHUB ACTIVITY</small>
            <h1>My Activity</h1>
            <p>Your campus participation, reported issues, event RSVPs, and Lost &amp; Found posts.</p>
          </div>
        </div>

        <div className="activity-sections">
          {/* Reported Issues Activity */}
          <Card className="activity-card">
            <div className="section-title">
              <div>
                <p className="eyebrow">CAMPUS CARE</p>
                <h2>Reported Issues ({issues.length})</h2>
              </div>
              <Link to="/report-issue">
                Report issue <ArrowRight size={14} />
              </Link>
            </div>

            {issues.length > 0 ? (
              <div className="item-list">
                {issues.map((issue) => (
                  <div className="detail-row" key={issue.id}>
                    <span className="item-icon issue-icon-bubble">
                      <Flag size={16} />
                    </span>
                    <div>
                      <strong>{issue.title || `${issue.category} Report`}</strong>
                      <p>
                        {issue.location} · {issue.created} · {issue.category}
                      </p>
                    </div>
                    <div className="item-badges-row">
                      <Badge className={issueStatusClass(issue.status)}>{issue.status}</Badge>
                      <Badge className={priorityClass(issue.priority)}>{issue.priority}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="map-note">You haven’t reported any campus issues yet.</p>
            )}
          </Card>
          {/* Lost & Found Activity */}
          <Card className="activity-card">
            <div className="section-title">
              <div>
                <p className="eyebrow">COMMUNITY BOARD</p>
                <h2>Your Lost &amp; Found Items ({myItems.length})</h2>
              </div>
              <Link to="/lost-found">
                View board <ArrowRight size={14} />
              </Link>
            </div>

            {myItems.length > 0 ? (
              <div className="item-list">
                {myItems.map((item) => (
                  <div className="detail-row" key={item.id}>
                    <span className={`item-icon ${item.type.toLowerCase()}`}>
                      {item.type === "Found" ? <CheckCircle2 size={16} /> : <Search size={16} />}
                    </span>
                    <div>
                      <strong>{item.name}</strong>
                      <p>
                        {item.location} · {item.date}
                        {item.claimed_by === user?.id ? " · Claimed by you" : ""}
                      </p>
                    </div>
                    <div className="item-badges-row">
                      <Badge className={item.type === "Found" ? "badge-found" : "badge-lost"}>
                        {item.type}
                      </Badge>
                      {item.isClaimed && <Badge className="badge-claimed">Claimed</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="map-note">You haven’t posted or claimed any items yet.</p>
            )}
          </Card>

          {/* Event RSVPs Activity */}
          <Card className="activity-card">
            <div className="section-title">
              <div>
                <p className="eyebrow">CAMPUS CALENDAR</p>
                <h2>Attending Events ({myRsvps.length})</h2>
              </div>
              <Link to="/events">
                View calendar <ArrowRight size={14} />
              </Link>
            </div>

            {myRsvps.length > 0 ? (
              <div className="item-list">
                {myRsvps.map((event) => (
                  <div className="detail-row" key={event.id}>
                    <div>
                      <strong>{event.title}</strong>
                      <p>
                        <CalendarDays size={13} /> {event.date} · {event.time} · {event.location}
                      </p>
                    </div>
                    <Badge>{event.category}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="map-note">No confirmed event RSVPs yet.</p>
            )}
          </Card>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="heading">
        <div>
          <small>CAMPUSHUB</small>
          <h1>{title}</h1>
          <p>A focused workspace for your campus life.</p>
        </div>
        <Button disabled title="Available in a later phase">
          Create new
        </Button>
      </div>
      <Card>
        <div className="empty">
          <Sparkles />
          <Empty title={`${title} is ready for your campus.`} />
        </div>
      </Card>
    </motion.div>
  );
}

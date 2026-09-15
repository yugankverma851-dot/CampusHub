import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Search,
  CheckCircle2,
  Flag,
  ShieldCheck,
  ArrowRight,
  Inbox,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Card, Badge } from "../components/ui";
import { useData } from "../data/AppData";

function issueStatusClass(status) {
  const s = String(status || "").toLowerCase().replace(/\s+/g, "-");
  if (s === "resolved") return "badge-status-resolved";
  if (s === "in-progress" || s === "progress") return "badge-status-progress";
  if (s === "acknowledged") return "badge-status-acknowledged";
  return "badge-status-open";
}

function priorityClass(priority) {
  const p = String(priority || "").toLowerCase();
  if (p === "high") return "badge-priority-high";
  if (p === "low") return "badge-priority-low";
  return "badge-priority-medium";
}

function parseTimestamp(isoStr, fallbackStr) {
  if (isoStr) {
    const t = new Date(isoStr).getTime();
    if (!Number.isNaN(t)) return t;
  }
  if (fallbackStr && typeof fallbackStr === "string") {
    const direct = new Date(fallbackStr).getTime();
    if (!Number.isNaN(direct)) return direct;
    const year = new Date().getFullYear();
    const withYear = new Date(`${fallbackStr} ${year}`).getTime();
    if (!Number.isNaN(withYear)) return withYear;
  }
  return 0;
}

function formatRelativeTime(timestamp, fallbackStr) {
  if (timestamp && timestamp > 0) {
    const diffMs = Date.now() - timestamp;
    if (diffMs >= 0) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays}d ago`;
      return new Date(timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  }
  return fallbackStr || "Recent";
}

export default function ActivityPage() {
  const { myItems, events, issues, user, loading } = useData();
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const currentUserId = user?.id || "demo-student-user";

  const myRsvps = useMemo(() => events.filter((e) => e.rsvp), [events]);
  const resolvedIssues = useMemo(
    () => issues.filter((i) => String(i.status || "").toLowerCase() === "resolved"),
    [issues],
  );

  const activities = useMemo(() => {
    const list = [];

    // 1. Event RSVPs
    (events || []).forEach((event) => {
      if (event.rsvp) {
        const ts = parseTimestamp(event.created_at || event.event_date, event.date);
        list.push({
          id: `rsvp-${event.id}`,
          type: "event",
          categoryTag: "Event RSVP",
          title: event.title,
          description: `Attending on ${event.date || event.event_date || "Upcoming"} · ${event.time || ""} at ${event.location || "Campus"}`,
          location: event.location,
          timestamp: ts,
          dateDisplay: formatRelativeTime(ts, event.date),
          statusBadge: "RSVP Confirmed",
          statusClass: "badge-status-progress",
          icon: CalendarDays,
          iconBubbleClass: "activity-icon-bubble event-bubble",
          linkTo: "/events",
          linkAction: "View Event",
        });
      }
    });

    // 2. Lost & Found posts / claims
    (myItems || []).forEach((item) => {
      const isOwner = item.reported_by === currentUserId || !item.reported_by;
      const isClaimer = item.claimed_by === currentUserId;

      if (isOwner) {
        const ts = parseTimestamp(item.created_at, item.date);
        list.push({
          id: `item-post-${item.id}`,
          type: "lost_found",
          categoryTag: item.type === "Found" ? "Found Item Posted" : "Lost Item Reported",
          title: item.name,
          description: `${item.type === "Found" ? "Found at" : "Lost at"} ${item.location || "Campus"}${
            item.isClaimed ? " · Claimed" : " · Active on community board"
          }`,
          location: item.location,
          timestamp: ts,
          dateDisplay: formatRelativeTime(ts, item.date),
          statusBadge: item.type === "Found" ? "Found Posted" : "Lost Reported",
          statusClass: item.type === "Found" ? "badge-found" : "badge-lost",
          secondaryBadge: item.isClaimed ? "Claimed" : null,
          secondaryBadgeClass: "badge-claimed",
          icon: item.type === "Found" ? CheckCircle2 : Search,
          iconBubbleClass: `activity-icon-bubble ${item.type === "Found" ? "found-bubble" : "lost-bubble"}`,
          linkTo: "/lost-found",
          linkAction: "View Board",
        });
      }

      if (isClaimer && !isOwner) {
        const ts = parseTimestamp(item.updated_at || item.created_at, item.date);
        list.push({
          id: `item-claim-${item.id}`,
          type: "lost_found",
          categoryTag: "Claimed Belonging",
          title: item.name,
          description: `You claimed this item found at ${item.location || "Campus"}`,
          location: item.location,
          timestamp: ts,
          dateDisplay: formatRelativeTime(ts, item.date),
          statusBadge: "Claimed by You",
          statusClass: "badge-claimed",
          icon: CheckCircle2,
          iconBubbleClass: "activity-icon-bubble found-bubble",
          linkTo: "/lost-found",
          linkAction: "View Item",
        });
      }
    });

    // 3. Issue reports & status updates
    (issues || []).forEach((issue) => {
      const ts = parseTimestamp(issue.created_at, issue.created);
      list.push({
        id: `issue-report-${issue.id}`,
        type: "issue",
        categoryTag: `${issue.category || "Facilities"} Report`,
        title: issue.title || `${issue.category || "Campus"} Issue`,
        description: `Reported at ${issue.location}: "${issue.description || "Issue logged"}"`,
        location: issue.location,
        timestamp: ts,
        dateDisplay: formatRelativeTime(ts, issue.created),
        statusBadge: issue.status || "Open",
        statusClass: issueStatusClass(issue.status),
        secondaryBadge: issue.priority,
        secondaryBadgeClass: priorityClass(issue.priority),
        icon: Flag,
        iconBubbleClass: "activity-icon-bubble issue-bubble",
        linkTo: "/report-issue",
        linkAction: "Track Issue",
      });

      // Progress updates on this issue
      if (Array.isArray(issue.updates) && issue.updates.length > 1) {
        issue.updates.slice(1).forEach((update, idx) => {
          const updateTs = parseTimestamp(update.created_at, update.date);
          list.push({
            id: `issue-update-${issue.id}-${update.id || idx}`,
            type: "issue",
            categoryTag: "Status Update",
            title: `${issue.title || issue.category}: ${update.status}`,
            description: update.message || `Status changed to ${update.status}`,
            location: issue.location,
            timestamp: updateTs || ts + 1000 * (idx + 1),
            dateDisplay: formatRelativeTime(updateTs, update.date),
            statusBadge: update.status,
            statusClass: issueStatusClass(update.status),
            icon: ShieldCheck,
            iconBubbleClass: "activity-icon-bubble update-bubble",
            linkTo: "/report-issue",
            linkAction: "View Progress",
          });
        });
      }
    });

    // Sort newest first
    list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    return list;
  }, [events, myItems, issues, currentUserId]);

  const filteredActivities = useMemo(() => {
    let result = activities;

    if (activeFilter !== "all") {
      result = result.filter((act) => act.type === activeFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (act) =>
          act.title.toLowerCase().includes(q) ||
          act.description.toLowerCase().includes(q) ||
          (act.categoryTag && act.categoryTag.toLowerCase().includes(q)) ||
          (act.location && act.location.toLowerCase().includes(q)),
      );
    }

    return result;
  }, [activities, activeFilter, searchQuery]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="activity-page-container"
    >
      {/* Header */}
      <div className="heading">
        <div>
          <small>YOUR CAMPUS FOOTPRINT</small>
          <h1>My Activity</h1>
          <p>Your campus participation, event RSVPs, community posts, and facilities care in one chronological feed.</p>
        </div>
      </div>

      {/* Quick Summary Metrics Grid */}
      <div className="activity-stats-grid">
        <div className="activity-stat-card">
          <div className="stat-icon-bubble primary">
            <CalendarDays size={20} />
          </div>
          <div>
            <strong>{myRsvps.length}</strong>
            <span>Attending Events</span>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="stat-icon-bubble success">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <strong>{myItems.length}</strong>
            <span>Lost &amp; Found Items</span>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="stat-icon-bubble danger">
            <Flag size={20} />
          </div>
          <div>
            <strong>{issues.length}</strong>
            <span>Reported Issues</span>
          </div>
        </div>

        <div className="activity-stat-card">
          <div className="stat-icon-bubble info">
            <ShieldCheck size={20} />
          </div>
          <div>
            <strong>{resolvedIssues.length}</strong>
            <span>Resolved / Closed</span>
          </div>
        </div>
      </div>

      {/* Main Activity Feed Card */}
      <Card className="activity-main-card">
        {/* Controls Bar: Filters & Search */}
        <div className="activity-controls-bar">
          <div className="activity-filter-tabs">
            <button
              type="button"
              className={`activity-tab-btn ${activeFilter === "all" ? "active" : ""}`}
              onClick={() => setActiveFilter("all")}
            >
              All Activity
              <span className="tab-count">{activities.length}</span>
            </button>
            <button
              type="button"
              className={`activity-tab-btn ${activeFilter === "event" ? "active" : ""}`}
              onClick={() => setActiveFilter("event")}
            >
              Event RSVPs
              <span className="tab-count">{myRsvps.length}</span>
            </button>
            <button
              type="button"
              className={`activity-tab-btn ${activeFilter === "lost_found" ? "active" : ""}`}
              onClick={() => setActiveFilter("lost_found")}
            >
              Lost &amp; Found
              <span className="tab-count">{myItems.length}</span>
            </button>
            <button
              type="button"
              className={`activity-tab-btn ${activeFilter === "issue" ? "active" : ""}`}
              onClick={() => setActiveFilter("issue")}
            >
              Issues &amp; Reports
              <span className="tab-count">{issues.length}</span>
            </button>
          </div>

          <div className="activity-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search my activity..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="activity-clear-search"
                onClick={() => setSearchQuery("")}
              >
                &times;
              </button>
            )}
          </div>
        </div>

        {/* Activity Timeline List */}
        {loading ? (
          <div className="activity-loading-state">
            <p>Loading your campus activity...</p>
          </div>
        ) : filteredActivities.length > 0 ? (
          <div className="activity-feed-list">
            {filteredActivities.map((act) => {
              const IconComp = act.icon;
              return (
                <article className="activity-feed-item" key={act.id}>
                  <div className={act.iconBubbleClass}>
                    <IconComp size={18} />
                  </div>

                  <div className="activity-feed-content">
                    <div className="activity-feed-header">
                      <span className="activity-category-tag">{act.categoryTag}</span>
                      <span className="activity-feed-time">{act.dateDisplay}</span>
                    </div>

                    <h3 className="activity-feed-title">{act.title}</h3>
                    <p className="activity-feed-desc">{act.description}</p>

                    <div className="activity-feed-footer">
                      <div className="activity-badges-group">
                        {act.statusBadge && (
                          <Badge className={act.statusClass}>{act.statusBadge}</Badge>
                        )}
                        {act.secondaryBadge && (
                          <Badge className={act.secondaryBadgeClass}>{act.secondaryBadge}</Badge>
                        )}
                      </div>

                      <Link to={act.linkTo} className="activity-feed-action-btn">
                        {act.linkAction} <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="activity-empty-state">
            <div className="empty-icon-wrap">
              <Inbox size={36} />
            </div>
            <h3>
              {searchQuery
                ? "No matching activity found"
                : activeFilter === "event"
                ? "No confirmed event RSVPs yet"
                : activeFilter === "lost_found"
                ? "No items posted or claimed yet"
                : activeFilter === "issue"
                ? "No campus issues reported yet"
                : "No campus activity recorded yet"}
            </h3>
            <p>
              {searchQuery
                ? "Try searching for a different keyword or switch to another filter tab."
                : activeFilter === "event"
                ? "Discover campus workshops, competitions, and conferences to RSVP."
                : activeFilter === "lost_found"
                ? "Report a lost belonging or browse found items on the community board."
                : activeFilter === "issue"
                ? "Help keep campus clean and functional by submitting a quick care report."
                : "Start exploring campus events, report issues, or post on the Lost & Found board."}
            </p>

            <div className="empty-action-row">
              {activeFilter === "event" && (
                <Link to="/events" className="button">
                  <CalendarDays size={15} /> Discover Events
                </Link>
              )}
              {activeFilter === "lost_found" && (
                <Link to="/lost-found" className="button">
                  <Search size={15} /> Open Lost &amp; Found
                </Link>
              )}
              {activeFilter === "issue" && (
                <Link to="/report-issue" className="button">
                  <Flag size={15} /> Report an Issue
                </Link>
              )}
              {activeFilter === "all" && (
                <div className="empty-multi-actions">
                  <Link to="/events" className="button">
                    Explore Events
                  </Link>
                  <Link to="/report-issue" className="activity-secondary-link">
                    Report Issue
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

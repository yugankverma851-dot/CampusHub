/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { backend } from "../services/backend";
import { useAuth } from "../context/AuthContext";

const Store = createContext(null);

const seedEvents = [
  {
    id: 1,
    title: "AI & Innovation Summit",
    date: "Sep 15",
    time: "10:00 AM",
    location: "Auditorium 2",
    category: "Technology",
    description: "Student talks, startup demos, and practical AI labs.",
    rsvp: false,
    rsvpCount: 24,
  },
  {
    id: 2,
    title: "Design Thinking Sprint",
    date: "Sep 17",
    time: "3:30 PM",
    location: "Innovation Studio",
    category: "Workshop",
    description: "A collaborative problem-solving session for makers.",
    rsvp: false,
    rsvpCount: 16,
  },
  {
    id: 3,
    title: "Open Mic: Campus Voices",
    date: "Sep 19",
    time: "5:00 PM",
    location: "Student Centre",
    category: "Culture",
    description: "Stories, poetry, music and student performances.",
    rsvp: false,
    rsvpCount: 38,
  },
  {
    id: 4,
    title: "Career Prep Lab",
    date: "Sep 21",
    time: "11:00 AM",
    location: "Block 34 · Room 212",
    category: "Career",
    description: "Build a sharper resume and practice interviews.",
    rsvp: false,
    rsvpCount: 12,
  },
];

const seedItems = [
  {
    id: 1,
    name: "Black Casio calculator",
    type: "Found",
    category: "Academic",
    location: "Central Library",
    date: "Sep 12",
    description: "Found near the second-floor study tables.",
  },
  {
    id: 2,
    name: "Grey hoodie",
    type: "Lost",
    category: "Clothing",
    location: "Student Centre",
    date: "Sep 11",
    description: "Grey zip-up hoodie left after an evening club meeting.",
  },
  {
    id: 3,
    name: "Silver keychain",
    type: "Found",
    category: "Personal",
    location: "Block 28 foyer",
    date: "Sep 10",
    description: "A small silver keychain with two keys attached.",
  },
];

const seedIssues = [
  {
    id: 1,
    title: "Classroom projector not powering on",
    category: "Facilities",
    location: "Academic block C-214",
    priority: "High",
    description: "Classroom projector is not powering on.",
    status: "In Progress",
    created: "Sep 11",
    updates: [
      { id: 1, status: "Open", message: "Report received and assigned to AV technician.", date: "Sep 11 · 9:15 AM" },
      { id: 2, status: "In Progress", message: "Technician inspected power board; replacement ordered.", date: "Sep 11 · 11:30 AM" },
    ],
  },
  {
    id: 2,
    title: "Water dispenser leak near lounge",
    category: "Utilities",
    location: "Residence Hall 2",
    priority: "Medium",
    description: "Water dispenser is leaking near the common area.",
    status: "Open",
    created: "Sep 10",
    updates: [
      { id: 1, status: "Open", message: "Report logged with campus facilities maintenance.", date: "Sep 10 · 2:00 PM" },
    ],
  },
  {
    id: 3,
    title: "Pathway lighting replacement",
    category: "Safety",
    location: "East walkway",
    priority: "Low",
    description: "Pathway lighting needs replacement.",
    status: "Resolved",
    created: "Sep 8",
    updates: [
      { id: 1, status: "Open", message: "Work order created for electrical team.", date: "Sep 8 · 6:00 PM" },
      { id: 2, status: "Resolved", message: "Light fixture repaired and bulb replaced.", date: "Sep 9 · 10:00 AM" },
    ],
  },
];

const seedAllIssues = [
  ...seedIssues,
  {
    id: 4,
    title: "Library HVAC low airflow on 3rd floor",
    category: "Facilities",
    location: "Central Library · 3rd Floor Quiet Study",
    priority: "High",
    description: "Ventilation is extremely low and ambient temperature has exceeded 28°C.",
    status: "New",
    created: "Sep 12",
    reported_by: "demo-student-user-2",
    updates: [
      { id: 1, status: "New", message: "Initial automated alert received from student report.", date: "Sep 12 · 8:30 AM" },
    ],
  },
  {
    id: 5,
    title: "Broken emergency lighting unit in Stairwell B",
    category: "Safety",
    location: "Block 14 · Stairwell B",
    priority: "High",
    description: "Backup battery indicator is flashing red and the LED panel is unlit.",
    status: "Acknowledged",
    created: "Sep 12",
    reported_by: "demo-student-user-3",
    updates: [
      { id: 1, status: "Open", message: "Report logged via safety audit.", date: "Sep 12 · 9:00 AM" },
      { id: 2, status: "Acknowledged", message: "Assigned to electrical response team; inspection queued.", date: "Sep 12 · 9:45 AM" },
    ],
  },
];

const seedStaffMembers = [
  { id: "staff-1", full_name: "Marcus Vance", role: "Facilities Lead", avatar_url: "" },
  { id: "staff-2", full_name: "Elena Rostova", role: "Safety Officer", avatar_url: "" },
  { id: "staff-3", full_name: "Devon Chen", role: "Utilities Specialist", avatar_url: "" },
];

const seedNotifications = [
  {
    id: "demo-notif-1",
    type: "event",
    title: "AI & Innovation Summit",
    message: "Reminder: Event starts at 10:00 AM in Auditorium 2.",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    time: "45m ago",
  },
  {
    id: "demo-notif-2",
    type: "issue",
    title: "Classroom projector report updated",
    message: "AV technician inspected power board; replacement ordered.",
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    time: "3h ago",
  },
  {
    id: "demo-notif-3",
    type: "system",
    title: "Welcome to CampusHub",
    message: "Discover campus events, lost & found belongings, and facilities care.",
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    time: "Yesterday",
  },
];

const fallbackStudent = {
  firstName: "Campus",
  fullName: "Campus Member",
  program: "Student · Campus Member",
  role: "Student",
  initials: "CM",
  avatarUrl: "",
};

function formatShortDate(value) {
  if (!value) return "Upcoming";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function parseActivityTimestamp(isoStr, fallbackStr) {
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

function formatActivityTime(isoStr, fallbackStr) {
  if (isoStr) {
    const parsed = new Date(isoStr).getTime();
    if (!Number.isNaN(parsed)) {
      const diffMs = Date.now() - parsed;
      if (diffMs >= 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffMins < 1) return "Just now";
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return "Yesterday";
        return new Date(isoStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      }
    }
  }
  return fallbackStr || "Recent";
}

export function buildCampusActivityFeed({ events = [], items = [], issues = [] } = {}) {
  const list = [];

  // 1. Events created & upcoming
  for (const event of events) {
    const ts = parseActivityTimestamp(event.created_at, event.event_date || event.date);
    const timeDisplay = formatActivityTime(
      event.created_at,
      event.date ? `${event.date} · ${event.time || "Upcoming"}` : "Upcoming",
    );

    list.push({
      id: `act-event-${event.id}`,
      title: `New event: ${event.title}`,
      time: timeDisplay,
      level: event.category || "Event",
      badgeClass: "",
      timestamp: ts,
    });

    // 2. Event RSVPs
    if (event.rsvp) {
      list.push({
        id: `act-rsvp-user-${event.id}`,
        title: `RSVP confirmed: ${event.title}`,
        time: timeDisplay,
        level: "Going",
        badgeClass: "badge-status-resolved",
        timestamp: ts ? ts + 20 : Date.now(),
      });
    } else if (event.rsvpCount > 0) {
      list.push({
        id: `act-rsvp-count-${event.id}`,
        title: `${event.rsvpCount} ${event.rsvpCount === 1 ? "student" : "students"} attending ${event.title}`,
        time: timeDisplay,
        level: "RSVP",
        badgeClass: "",
        timestamp: ts ? ts + 10 : Date.now() - 10000,
      });
    }
  }

  // 3. Lost & Found posts and claims
  for (const item of items) {
    const ts = parseActivityTimestamp(item.created_at, item.item_date || item.date);
    const timeDisplay = formatActivityTime(item.created_at, item.date || "Recent");

    if (item.isClaimed) {
      list.push({
        id: `act-item-claimed-${item.id}`,
        title: `Item claimed: ${item.name}`,
        time: item.claimed_at ? formatActivityTime(item.claimed_at, timeDisplay) : timeDisplay,
        level: "Claimed",
        badgeClass: "badge-claimed",
        timestamp: item.claimed_at ? parseActivityTimestamp(item.claimed_at) : (ts ? ts + 30 : Date.now()),
      });
    }

    list.push({
      id: `act-item-posted-${item.id}`,
      title: `${item.type === "Found" ? "Found item" : "Lost item"}: ${item.name}`,
      time: timeDisplay,
      level: item.type || "Item",
      badgeClass: item.type === "Found" ? "badge-found" : "badge-lost",
      timestamp: ts,
    });
  }

  // 4. Issue reports & issue updates
  for (const issue of issues) {
    const ts = parseActivityTimestamp(issue.created_at, issue.created);
    const timeDisplay = formatActivityTime(issue.created_at, issue.created || "Recent");

    if (Array.isArray(issue.updates)) {
      for (const u of issue.updates) {
        const uTs = parseActivityTimestamp(u.created_at, u.date);
        const uTime = formatActivityTime(u.created_at, u.date || timeDisplay);
        const statusNorm = String(u.status || "").toLowerCase().replace(/\s+/g, "-");
        let badgeClass = "badge-status-open";
        if (statusNorm === "resolved") badgeClass = "badge-status-resolved";
        else if (statusNorm === "in-progress") badgeClass = "badge-status-progress";
        else if (statusNorm === "acknowledged") badgeClass = "badge-status-acknowledged";

        list.push({
          id: `act-issue-upd-${issue.id}-${u.id}`,
          title: `${issue.title || `${issue.category} Report`}: ${u.status}`,
          time: uTime,
          level: u.status || "Update",
          badgeClass,
          timestamp: uTs || (ts ? ts + 40 : 0),
        });
      }
    }

    const issueStatusNorm = String(issue.status || "").toLowerCase().replace(/\s+/g, "-");
    let reportBadgeClass = "badge-status-open";
    if (issueStatusNorm === "resolved") reportBadgeClass = "badge-status-resolved";
    else if (issueStatusNorm === "in-progress") reportBadgeClass = "badge-status-progress";

    list.push({
      id: `act-issue-rep-${issue.id}`,
      title: `Report: ${issue.title || `${issue.category} Report`}`,
      time: timeDisplay,
      level: issue.status || "Open",
      badgeClass: reportBadgeClass,
      timestamp: ts,
    });
  }

  // Deduplicate and sort newest first
  const seen = new Set();
  const unique = [];
  for (const entry of list) {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      unique.push(entry);
    }
  }

  unique.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  return unique.slice(0, 5);
}

export function DataProvider({ children }) {
  const { user: authUser, isDemo, setAvatarUrl: authSetAvatar } = useAuth();

  const [events, setEvents] = useState(seedEvents);
  const [items, setItems] = useState(seedItems);
  const [issues, setIssues] = useState(seedIssues);
  const [allIssues, setAllIssues] = useState(seedAllIssues);
  const [staffMembers, setStaffMembers] = useState(seedStaffMembers);
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [allIssuesLoading, setAllIssuesLoading] = useState(false);
  const [notifications, setNotifications] = useState(seedNotifications);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [error, setError] = useState(null);

  const currentUser = authUser || fallbackStudent;
  const isLive = Boolean(backend.enabled && !isDemo);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((notif) => !notif.read).length,
    [notifications],
  );

  useEffect(() => {
    if (!isLive) return undefined;

    let cancelled = false;
    const isStaff = authUser?.role === "Staff" || authUser?.role === "Admin";
    const loadPromises = [
      backend.events(authUser?.id),
      backend.items(),
      backend.issues(authUser?.id),
      backend.notifications(authUser?.id),
    ];
    if (isStaff) {
      loadPromises.push(backend.allIssues());
      loadPromises.push(backend.getStaffMembers());
    }

    Promise.all(loadPromises)
      .then(([nextEvents, nextItems, nextIssues, nextNotifications, nextAllIssues, nextStaff]) => {
        if (cancelled) return;
        if (Array.isArray(nextEvents)) setEvents(nextEvents);
        if (Array.isArray(nextItems)) setItems(nextItems);
        if (Array.isArray(nextIssues)) setIssues(nextIssues);
        if (Array.isArray(nextNotifications)) setNotifications(nextNotifications);
        if (Array.isArray(nextAllIssues)) setAllIssues(nextAllIssues);
        if (Array.isArray(nextStaff)) setStaffMembers(nextStaff);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't refresh live campus data. Showing local content.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          setEventsLoading(false);
          setItemsLoading(false);
          setIssuesLoading(false);
          setAllIssuesLoading(false);
          setNotificationsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isLive, authUser?.id, authUser?.role]);

  // Realtime subscriptions for live notifications, issues, events, RSVPs, and lost & found
  useEffect(() => {
    if (!isLive || !authUser?.id) {
      return undefined;
    }

    const unsubNotifications = backend.subscribeNotifications(authUser.id, {
      onInsert: (newNotif) => {
        setNotifications((current) => {
          if (current.some((n) => n.id === newNotif.id)) return current;
          return [newNotif, ...current];
        });
      },
      onUpdate: (updatedNotif) => {
        setNotifications((current) =>
          current.map((n) => (n.id === updatedNotif.id ? updatedNotif : n)),
        );
      },
      onDelete: (deletedId) => {
        setNotifications((current) => current.filter((n) => n.id !== deletedId));
      },
    });

    const unsubIssues = backend.subscribeIssues(authUser.id, {
      onUpdate: (updatedIssue) => {
        setIssues((current) =>
          current.map((issue) =>
            issue.id === updatedIssue.id ? { ...issue, ...updatedIssue } : issue,
          ),
        );
      },
    });

    let unsubAllIssues = () => {};
    if (authUser?.role === "Staff" || authUser?.role === "Admin") {
      unsubAllIssues = backend.subscribeAllIssues({
        onInsert: (newIssue) => {
          setAllIssues((current) => {
            if (current.some((i) => i.id === newIssue.id)) return current;
            return [newIssue, ...current];
          });
        },
        onUpdate: (updatedIssue) => {
          setAllIssues((current) =>
            current.map((i) => (i.id === updatedIssue.id ? { ...i, ...updatedIssue } : i)),
          );
        },
        onDelete: (deletedId) => {
          setAllIssues((current) => current.filter((i) => i.id !== deletedId));
        },
      });
    }

    const unsubEvents = backend.subscribeEvents(authUser.id, {
      onInsert: (newEvent) => {
        setEvents((current) => {
          if (current.some((e) => e.id === newEvent.id)) {
            return current.map((e) => (e.id === newEvent.id ? { ...e, ...newEvent } : e));
          }
          const next = [...current, newEvent];
          return next.sort((a, b) => {
            const da = a.event_date || "";
            const db = b.event_date || "";
            if (!da && !db) return 0;
            if (!da) return 1;
            if (!db) return -1;
            return da.localeCompare(db);
          });
        });
      },
      onUpdate: (updatedEvent) => {
        setEvents((current) =>
          current.map((e) => (e.id === updatedEvent.id ? { ...e, ...updatedEvent } : e))
        );
      },
      onDelete: (deletedId) => {
        setEvents((current) => current.filter((e) => e.id !== deletedId));
      },
    });

    const unsubEventRsvps = backend.subscribeEventRsvps({
      onInsert: (rsvpRecord) => {
        const eventId = rsvpRecord?.event_id;
        const profileId = rsvpRecord?.profile_id;
        if (!eventId) return;

        const isMe = Boolean(authUser?.id && profileId === authUser.id);

        setEvents((current) =>
          current.map((event) => {
            if (event.id !== eventId) return event;

            // Avoid duplicate increments if local user's RSVP state is already confirmed
            if (isMe && event.rsvp) {
              return event;
            }

            const nextCount = (event.rsvpCount ?? 0) + 1;
            return {
              ...event,
              rsvp: isMe ? true : event.rsvp,
              rsvpCount: nextCount,
            };
          })
        );

        backend.getEvent(eventId, authUser.id).then((freshEvent) => {
          if (freshEvent) {
            setEvents((current) =>
              current.map((e) => (e.id === freshEvent.id ? freshEvent : e))
            );
          }
        }).catch(() => {});
      },

      onDelete: (rsvpRecord) => {
        const eventId = rsvpRecord?.event_id;
        const profileId = rsvpRecord?.profile_id;
        if (!eventId) return;

        const isMe = Boolean(authUser?.id && profileId === authUser.id);

        setEvents((current) =>
          current.map((event) => {
            if (event.id !== eventId) return event;

            // Avoid duplicate decrements if local user's RSVP state is already cancelled
            if (isMe && !event.rsvp) {
              return event;
            }

            const nextCount = Math.max(0, (event.rsvpCount ?? 0) - 1);
            return {
              ...event,
              rsvp: isMe ? false : event.rsvp,
              rsvpCount: nextCount,
            };
          })
        );

        backend.getEvent(eventId, authUser.id).then((freshEvent) => {
          if (freshEvent) {
            setEvents((current) =>
              current.map((e) => (e.id === freshEvent.id ? freshEvent : e))
            );
          }
        }).catch(() => {});
      },

      onUpdate: (rsvpRecord) => {
        const eventId = rsvpRecord?.event_id;
        if (!eventId) return;
        backend.getEvent(eventId, authUser.id).then((freshEvent) => {
          if (freshEvent) {
            setEvents((current) =>
              current.map((e) => (e.id === freshEvent.id ? freshEvent : e))
            );
          }
        }).catch(() => {});
      },
    });

    const unsubItems = backend.subscribeItems({
      onInsert: (newItem) => {
        setItems((current) => {
          if (current.some((item) => item.id === newItem.id)) {
            return current.map((item) => (item.id === newItem.id ? { ...item, ...newItem } : item));
          }
          return [newItem, ...current];
        });
      },
      onUpdate: (updatedItem) => {
        setItems((current) =>
          current.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item))
        );
      },
      onDelete: (deletedId) => {
        setItems((current) => current.filter((item) => item.id !== deletedId));
      },
    });

    return () => {
      unsubNotifications();
      unsubIssues();
      unsubAllIssues();
      unsubEvents();
      unsubEventRsvps();
      unsubItems();
    };
  }, [isLive, authUser?.id, authUser?.role]);

  const refreshEvents = useCallback(async () => {
    if (!backend.enabled) return;
    setEventsLoading(true);
    try {
      const nextEvents = await backend.events(authUser?.id);
      if (Array.isArray(nextEvents)) {
        setEvents(nextEvents);
      }
    } catch {
      // Keep existing events
    } finally {
      setEventsLoading(false);
    }
  }, [authUser]);

  const refreshItems = useCallback(async () => {
    if (!backend.enabled) return;
    setItemsLoading(true);
    try {
      const nextItems = await backend.items();
      if (Array.isArray(nextItems)) {
        setItems(nextItems);
      }
    } catch {
      // Keep existing items
    } finally {
      setItemsLoading(false);
    }
  }, []);

  const refreshIssues = useCallback(async () => {
    if (!backend.enabled) return;
    setIssuesLoading(true);
    try {
      const nextIssues = await backend.issues(authUser?.id);
      if (Array.isArray(nextIssues)) {
        setIssues(nextIssues);
      }
    } catch {
      // Keep existing issues
    } finally {
      setIssuesLoading(false);
    }
  }, [authUser]);

  const refreshNotifications = useCallback(async () => {
    if (!backend.enabled || !authUser?.id) return;
    setNotificationsLoading(true);
    try {
      const nextNotifications = await backend.notifications(authUser.id);
      if (Array.isArray(nextNotifications)) {
        setNotifications(nextNotifications);
      }
    } catch {
      // Keep existing notifications
    } finally {
      setNotificationsLoading(false);
    }
  }, [authUser]);

  const refreshAllIssues = useCallback(async () => {
    if (!backend.enabled) return;
    setAllIssuesLoading(true);
    try {
      const list = await backend.allIssues();
      if (Array.isArray(list)) {
        setAllIssues(list);
      }
      const staffList = await backend.getStaffMembers();
      if (Array.isArray(staffList)) {
        setStaffMembers(staffList);
      }
    } catch {
      // Keep existing
    } finally {
      setAllIssuesLoading(false);
    }
  }, []);

  const myItems = useMemo(
    () => items.filter((item) => item.reported_by === authUser?.id || item.claimed_by === authUser?.id),
    [items, authUser?.id],
  );

  const updates = useMemo(() => {
    const relevantIssues =
      (authUser?.role === "Staff" || authUser?.role === "Admin") && allIssues.length > 0
        ? allIssues
        : issues;
    return buildCampusActivityFeed({
      events,
      items,
      issues: relevantIssues,
    });
  }, [events, items, issues, allIssues, authUser?.role]);

  const value = useMemo(
    () => ({
      events,
      items,
      myItems,
      issues,
      allIssues,
      allIssuesLoading,
      staffMembers,
      updates,
      user: currentUser,
      loading,
      eventsLoading,
      itemsLoading,
      issuesLoading,
      notifications,
      notificationsLoading,
      unreadNotificationCount,
      error,
      demoMode: !backend.enabled || isDemo,
      refreshEvents,
      refreshItems,
      refreshIssues,
      refreshAllIssues,
      refreshNotifications,

      rsvp: async (id) => {
        const target = events.find((event) => event.id === id);
        const currentlyRsvpd = Boolean(target?.rsvp);
        const nextRsvpd = !currentlyRsvpd;

        // Immediate optimistic UI update
        setEvents((current) =>
          current.map((event) => {
            if (event.id !== id) return event;
            const count = event.rsvpCount ?? 0;
            return {
              ...event,
              rsvp: nextRsvpd,
              rsvpCount: nextRsvpd ? count + 1 : Math.max(0, count - 1),
            };
          })
        );

        // Persistent update in Supabase
        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            await backend.toggleRsvp(id, authUser.id, currentlyRsvpd);
          } catch (err) {
            // Revert state if backend update fails
            setEvents((current) =>
              current.map((event) => {
                if (event.id !== id) return event;
                const count = event.rsvpCount ?? 0;
                return {
                  ...event,
                  rsvp: currentlyRsvpd,
                  rsvpCount: currentlyRsvpd ? count + 1 : Math.max(0, count - 1),
                };
              })
            );
            throw err;
          }
        }
      },

      createEvent: async (payload) => {
        // Authenticated creation with Supabase
        if (backend.enabled && !isDemo && authUser?.id) {
          const newEvent = await backend.createEvent(payload, authUser.id);
          if (newEvent) {
            setEvents((current) => [newEvent, ...current]);
            return newEvent;
          }
        }

        // Demo mode fallback
        let displayDate = payload.event_date;
        if (payload.event_date) {
          displayDate = formatShortDate(payload.event_date);
        }
        let displayTime = payload.event_time;
        if (payload.event_time && payload.event_time.includes(":")) {
          const [h, m] = payload.event_time.split(":");
          const hour = parseInt(h, 10);
          const ampm = hour >= 12 ? "PM" : "AM";
          const h12 = hour % 12 || 12;
          displayTime = `${h12}:${m} ${ampm}`;
        }

        const localEvent = {
          id: `local-${Date.now()}`,
          title: payload.title,
          description: payload.description,
          category: payload.category,
          location: payload.location,
          date: displayDate || "Upcoming",
          time: displayTime || "12:00 PM",
          event_date: payload.event_date,
          event_time: payload.event_time,
          end_date: payload.end_date || null,
          end_time: payload.end_time || null,
          image_url: payload.image_url || null,
          created_by: authUser?.id || "demo-student-user",
          rsvp: false,
          rsvpCount: 0,
        };

        setEvents((current) => [localEvent, ...current]);
        return localEvent;
      },

      postItem: async (payload) => {
        if (backend.enabled && !isDemo && authUser?.id) {
          const dbItem = await backend.postItem(payload, authUser.id);
          if (dbItem) {
            setItems((current) => [dbItem, ...current]);
            return dbItem;
          }
        }

        const localItem = {
          ...payload,
          id: `local-${Date.now()}`,
          date: formatShortDate(payload.date),
          reported_by: authUser?.id || "demo-student-user",
          claimed_by: null,
          isClaimed: false,
        };

        setItems((current) => [localItem, ...current]);
        return localItem;
      },

      claimItem: async (id) => {
        // Immediate optimistic UI update
        setItems((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, claimed_by: authUser?.id || "demo-student-user", isClaimed: true }
              : item
          )
        );

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const updated = await backend.claimItem(id, authUser.id);
            if (updated) {
              setItems((current) =>
                current.map((item) => (item.id === id ? updated : item))
              );
              return updated;
            }
          } catch (err) {
            // Revert on error
            setItems((current) =>
              current.map((item) =>
                item.id === id ? { ...item, claimed_by: null, isClaimed: false } : item
              )
            );
            throw err;
          }
        }
      },

      unclaimItem: async (id) => {
        // Immediate optimistic UI update
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, claimed_by: null, isClaimed: false } : item
          )
        );

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const updated = await backend.unclaimItem(id, authUser.id);
            if (updated) {
              setItems((current) =>
                current.map((item) => (item.id === id ? updated : item))
              );
              return updated;
            }
          } catch (err) {
            setItems((current) =>
              current.map((item) =>
                item.id === id ? { ...item, claimed_by: authUser.id, isClaimed: true } : item
              )
            );
            throw err;
          }
        }
      },

      createIssue: async (payload) => {
        if (backend.enabled && !isDemo && authUser?.id) {
          const dbIssue = await backend.createIssue(payload, authUser.id);
          if (dbIssue) {
            setIssues((current) => [dbIssue, ...current]);
            return dbIssue;
          }
        }

        const localIssue = {
          ...payload,
          id: `local-${Date.now()}`,
          title: payload.title || `${payload.category} Report`,
          status: "Open",
          priority: payload.priority || "Medium",
          created: "Just now",
          reported_by: authUser?.id || "demo-student-user",
          updates: [
            {
              id: `update-${Date.now()}`,
              status: "Open",
              message: "Report received and queued for review.",
              date: "Just now",
            },
          ],
        };

        setIssues((current) => [localIssue, ...current]);
        return localIssue;
      },

      reportIssue: async (payload) => {
        if (backend.enabled && !isDemo && authUser?.id) {
          const dbIssue = await backend.createIssue(payload, authUser.id);
          if (dbIssue) {
            setIssues((current) => [dbIssue, ...current]);
            return dbIssue;
          }
        }

        const localIssue = {
          ...payload,
          id: `local-${Date.now()}`,
          title: payload.title || `${payload.category} Report`,
          status: "Open",
          priority: payload.priority || "Medium",
          created: "Just now",
          reported_by: authUser?.id || "demo-student-user",
          updates: [
            {
              id: `update-${Date.now()}`,
              status: "Open",
              message: "Report received and queued for review.",
              date: "Just now",
            },
          ],
        };

        setIssues((current) => [localIssue, ...current]);
        return localIssue;
      },

      updateIssueStatus: async (issueId, newStatus, note = "") => {
        const timestamp = "Just now";
        const newUpdateEntry = {
          id: `local-upd-${Date.now()}`,
          status: newStatus,
          message: note.trim() || `Status updated to ${newStatus}`,
          date: timestamp,
          created_at: new Date().toISOString(),
        };

        const updater = (current) =>
          current.map((item) => {
            if (item.id !== issueId) return item;
            return {
              ...item,
              status: newStatus,
              updates: [newUpdateEntry, ...(item.updates || [])],
            };
          });

        setAllIssues(updater);
        setIssues(updater);

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const updated = await backend.updateIssueStatus(issueId, newStatus, authUser.id, note);
            if (updated) {
              setAllIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              setIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              return updated;
            }
          } catch (err) {
            refreshAllIssues();
            refreshIssues();
            throw err;
          }
        }
      },

      addIssueUpdate: async (issueId, { status, message }) => {
        const timestamp = "Just now";
        const newUpdateEntry = {
          id: `local-upd-${Date.now()}`,
          status: status || "Open",
          message: message.trim(),
          date: timestamp,
          created_at: new Date().toISOString(),
        };

        const updater = (current) =>
          current.map((item) => {
            if (item.id !== issueId) return item;
            return {
              ...item,
              status: status || item.status,
              updates: [newUpdateEntry, ...(item.updates || [])],
            };
          });

        setAllIssues(updater);
        setIssues(updater);

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const updated = await backend.addIssueUpdate(issueId, {
              status,
              message,
              staffUserId: authUser.id,
            });
            if (updated) {
              setAllIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              setIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              return updated;
            }
          } catch (err) {
            refreshAllIssues();
            refreshIssues();
            throw err;
          }
        }
      },

      assignIssue: async (issueId, assignedStaffId) => {
        const updater = (current) =>
          current.map((item) => (item.id === issueId ? { ...item, assigned_to: assignedStaffId } : item));

        setAllIssues(updater);
        setIssues(updater);

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const updated = await backend.assignIssue(issueId, assignedStaffId);
            if (updated) {
              setAllIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              setIssues((current) => current.map((i) => (i.id === issueId ? updated : i)));
              return updated;
            }
          } catch (err) {
            refreshAllIssues();
            throw err;
          }
        }
      },

      markNotificationRead: async (id) => {
        const target = notifications.find((n) => n.id === id);
        if (!target || target.read) return;

        // Immediate optimistic UI update
        setNotifications((current) =>
          current.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            await backend.markNotificationRead(id, authUser.id);
          } catch (err) {
            // Revert state on error
            setNotifications((current) =>
              current.map((n) => (n.id === id ? { ...n, read: false } : n)),
            );
            throw err;
          }
        }
      },

      markAllNotificationsRead: async () => {
        const hasUnread = notifications.some((n) => !n.read);
        if (!hasUnread) return;

        const previous = notifications;
        // Immediate optimistic UI update
        setNotifications((current) =>
          current.map((n) => ({ ...n, read: true })),
        );

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            await backend.markAllNotificationsRead(authUser.id);
          } catch (err) {
            // Revert state on error
            setNotifications(previous);
            throw err;
          }
        }
      },

      markUpdatesRead: () => {
        // Activity feed is dynamically derived from live campus events
      },

      setAvatar: (file) => {
        if (!file) return;
        authSetAvatar(file);
      },
    }),
    [
      events,
      items,
      myItems,
      issues,
      allIssues,
      allIssuesLoading,
      staffMembers,
      updates,
      currentUser,
      loading,
      eventsLoading,
      itemsLoading,
      issuesLoading,
      notifications,
      notificationsLoading,
      unreadNotificationCount,
      error,
      isDemo,
      authUser,
      authSetAvatar,
      refreshEvents,
      refreshItems,
      refreshIssues,
      refreshAllIssues,
      refreshNotifications,
    ],
  );

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useData = () => useContext(Store);


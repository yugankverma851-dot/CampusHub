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

const seedUpdates = [
  { id: 1, title: "Academic timetable window opens", level: "High", time: "Today · 9:00 AM", unread: true },
  { id: 2, title: "Library extended hours this weekend", level: "Info", time: "Today · 8:15 AM", unread: true },
  { id: 3, title: "Student services desk relocation", level: "Notice", time: "Yesterday · 4:30 PM", unread: true },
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

export function DataProvider({ children }) {
  const { user: authUser, isDemo, setAvatarUrl: authSetAvatar } = useAuth();

  const [events, setEvents] = useState(seedEvents);
  const [items, setItems] = useState(seedItems);
  const [issues, setIssues] = useState(seedIssues);
  const [updates, setUpdates] = useState(seedUpdates);
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [error, setError] = useState(null);

  const currentUser = authUser || fallbackStudent;
  const isLive = Boolean(backend.enabled && !isDemo);

  useEffect(() => {
    if (!isLive) return undefined;

    let cancelled = false;
    Promise.all([
      backend.events(authUser?.id),
      backend.items(),
      backend.issues(authUser?.id),
    ])
      .then(([nextEvents, nextItems, nextIssues]) => {
        if (cancelled) return;
        if (Array.isArray(nextEvents)) {
          setEvents(nextEvents);
        }
        if (Array.isArray(nextItems)) {
          setItems(nextItems);
        }
        if (Array.isArray(nextIssues)) {
          setIssues(nextIssues);
        }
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
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isLive, authUser?.id]);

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

  const myItems = useMemo(
    () => items.filter((item) => item.reported_by === authUser?.id || item.claimed_by === authUser?.id),
    [items, authUser?.id],
  );

  const value = useMemo(
    () => ({
      events,
      items,
      myItems,
      issues,
      updates,
      user: currentUser,
      loading,
      eventsLoading,
      itemsLoading,
      issuesLoading,
      error,
      demoMode: !backend.enabled || isDemo,
      refreshEvents,
      refreshItems,
      refreshIssues,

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

      markUpdatesRead: () => {
        setUpdates((current) => current.map((update) => ({ ...update, unread: false })));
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
      updates,
      currentUser,
      loading,
      eventsLoading,
      itemsLoading,
      issuesLoading,
      error,
      isDemo,
      authUser,
      authSetAvatar,
      refreshEvents,
      refreshItems,
      refreshIssues,
    ],
  );

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useData = () => useContext(Store);


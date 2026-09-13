/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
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
    category: "Facilities",
    location: "Academic block C-214",
    priority: "High",
    description: "Classroom projector is not powering on.",
    status: "In Progress",
    created: "Sep 11",
  },
  {
    id: 2,
    category: "Utilities",
    location: "Residence Hall 2",
    priority: "Medium",
    description: "Water dispenser is leaking near the common area.",
    status: "Open",
    created: "Sep 10",
  },
  {
    id: 3,
    category: "Safety",
    location: "East walkway",
    priority: "Low",
    description: "Pathway lighting needs replacement.",
    status: "Resolved",
    created: "Sep 8",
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
  if (!value) return "Just now";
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
  const [loading, setLoading] = useState(backend.enabled);
  const [error, setError] = useState(null);

  // Active user representation from authentication layer
  const currentUser = authUser || fallbackStudent;

  useEffect(() => {
    if (!backend.enabled) return undefined;

    let cancelled = false;
    Promise.all([backend.events(), backend.items(), backend.issues()])
      .then(([nextEvents, nextItems, nextIssues]) => {
        if (cancelled) return;
        if (nextEvents?.length) setEvents(nextEvents);
        if (nextItems?.length) setItems(nextItems);
        if (nextIssues?.length) setIssues(nextIssues);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Couldn't refresh live campus data. Showing local demo content.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      events,
      items,
      issues,
      updates,
      user: currentUser,
      loading,
      error,
      demoMode: !backend.enabled || isDemo,
      rsvp: async (id) => {
        // Toggle locally
        setEvents((current) =>
          current.map((event) => (event.id === id ? { ...event, rsvp: !event.rsvp } : event))
        );

        // Sync with backend if connected
        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            await backend.rsvp(id, authUser.id);
          } catch {
            // Local toggle is preserved
          }
        }
      },
      postItem: async (payload) => {
        const localItem = {
          ...payload,
          id: Date.now(),
          date: formatShortDate(payload.date),
        };

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const dbItem = await backend.postItem(payload, authUser.id);
            if (dbItem) {
              setItems((current) => [dbItem, ...current]);
              return dbItem;
            }
          } catch {
            // Fall back to local item
          }
        }

        setItems((current) => [localItem, ...current]);
        return localItem;
      },
      reportIssue: async (payload) => {
        const localIssue = {
          ...payload,
          id: Date.now(),
          status: "Open",
          created: "Just now",
        };

        if (backend.enabled && !isDemo && authUser?.id) {
          try {
            const dbIssue = await backend.reportIssue(payload, authUser.id);
            if (dbIssue) {
              setIssues((current) => [dbIssue, ...current]);
              return dbIssue;
            }
          } catch {
            // Fall back to local issue
          }
        }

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
    [events, items, issues, updates, currentUser, loading, error, isDemo, authUser, authSetAvatar],
  );

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useData = () => useContext(Store);

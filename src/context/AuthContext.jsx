/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { supabase, supabaseEnabled } from "../lib/supabase";
import { backend } from "../services/backend";

const AuthContext = createContext(null);

export function formatUserProfile(authUser, dbProfile, isDemo = false) {
  if (isDemo) {
    return {
      id: "demo-student-user",
      email: "student.demo@campushub.edu",
      firstName: "Alex",
      fullName: "Alex Rivera",
      program: "Computer Science · Year 3",
      role: "Student",
      initials: "AR",
      avatarUrl: "",
      isDemo: true,
    };
  }

  if (!authUser) return null;

  const meta = authUser.user_metadata || {};
  const fullName =
    dbProfile?.full_name ||
    meta.full_name ||
    meta.name ||
    (authUser.email ? authUser.email.split("@")[0] : "Student");

  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || "Student";
  const initials =
    nameParts.length >= 2
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : firstName.slice(0, 2).toUpperCase();

  const role = dbProfile?.role || meta.role || "Student";
  const program = dbProfile?.program || meta.program || "Student · Campus Member";
  const avatarUrl = dbProfile?.avatar_url || meta.avatar_url || "";

  return {
    id: authUser.id,
    email: authUser.email || "",
    firstName,
    fullName,
    program,
    role: role.charAt(0).toUpperCase() + role.slice(1),
    initials: initials || "ST",
    avatarUrl,
    isDemo: false,
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [rawUser, setRawUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId, fallbackUser = null) => {
    try {
      if (!supabase) return null;
      const data = await backend.getProfile(userId);
      if (data) return data;

      // If profile doesn't exist yet, attempt to create it
      if (fallbackUser) {
        const meta = fallbackUser.user_metadata || {};
        const newProfile = {
          id: userId,
          full_name: meta.full_name || meta.name || (fallbackUser.email ? fallbackUser.email.split("@")[0] : "Student"),
          role: meta.role || "student",
          program: meta.program || "Campus Member",
          avatar_url: meta.avatar_url || "",
        };
        try {
          const { data: created } = await supabase
            .from("profiles")
            .upsert(newProfile, { onConflict: "id" })
            .select()
            .single();
          return created || newProfile;
        } catch {
          return newProfile;
        }
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      try {
        const storedDemo = localStorage.getItem("campushub_demo_session") === "true";
        if (storedDemo) {
          if (mounted) {
            setIsDemo(true);
            const demoProf = {
              id: "demo-student-user",
              full_name: "Alex Rivera",
              role: "student",
              program: "Computer Science · Year 3",
            };
            setProfile(demoProf);
            setUser(formatUserProfile(null, demoProf, true));
            setLoading(false);
          }
          return;
        }

        if (supabase) {
          const { data, error } = await supabase.auth.getSession();
          if (error) {
            console.error("Supabase session error:", error);
          }
          const currentSession = data?.session;
          if (currentSession?.user && mounted) {
            setSession(currentSession);
            setRawUser(currentSession.user);
            const prof = await loadProfile(currentSession.user.id, currentSession.user);
            if (mounted) {
              setProfile(prof);
              setUser(formatUserProfile(currentSession.user, prof, false));
            }
          }
        }
      } catch (err) {
        console.error("Auth init exception:", err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initAuth();

    let subscription = null;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        const nextUser = newSession?.user || null;
        setRawUser(nextUser);

        if (nextUser) {
          localStorage.removeItem("campushub_demo_session");
          setIsDemo(false);
          const prof = await loadProfile(nextUser.id, nextUser);
          if (mounted) {
            setProfile(prof);
            setUser(formatUserProfile(nextUser, prof, false));
          }
        } else {
          const storedDemo = localStorage.getItem("campushub_demo_session") === "true";
          if (!storedDemo && mounted) {
            setUser(null);
            setProfile(null);
            setIsDemo(false);
          }
        }
        setLoading(false);
      });
      subscription = data?.subscription;
    }

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = useCallback(async ({ email, password }) => {
    if (!supabase) {
      throw new Error("Supabase is not configured. Please use Demo Mode below.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }, []);

  const signUp = useCallback(async ({ email, password, fullName }) => {
    if (!supabase) {
      throw new Error("Supabase is not configured. Please use Demo Mode below.");
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: "student",
          program: "Campus Member",
        },
      },
    });
    if (error) throw error;

    if (data.user) {
      try {
        await supabase.from("profiles").upsert(
          {
            id: data.user.id,
            full_name: fullName,
            role: "student",
            program: "Campus Member",
          },
          { onConflict: "id" }
        );
      } catch {
        // Safe to ignore if trigger handled it or RLS prevented
      }
    }

    return data;
  }, []);

  const signInDemo = useCallback(() => {
    localStorage.setItem("campushub_demo_session", "true");
    setIsDemo(true);
    const demoProf = {
      id: "demo-student-user",
      full_name: "Alex Rivera",
      role: "student",
      program: "Computer Science · Year 3",
    };
    setProfile(demoProf);
    setUser(formatUserProfile(null, demoProf, true));
    return true;
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem("campushub_demo_session");
    setIsDemo(false);
    setUser(null);
    setProfile(null);
    setRawUser(null);
    setSession(null);

    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Sign out error:", err);
      }
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      // Disallow modifying role via standard profile update workflow
      const { role: _ignoredRole, ...safeUpdates } = updates || {};

      if (isDemo) {
        setProfile((prev) => ({ ...prev, ...safeUpdates }));
        setUser((prev) => ({ ...prev, ...safeUpdates }));
        return safeUpdates;
      }

      if (!supabase || !rawUser) {
        throw new Error("Cannot update profile: not signed in.");
      }

      const updated = await backend.updateProfile(rawUser.id, safeUpdates);
      setProfile(updated);
      setUser(formatUserProfile(rawUser, updated, false));
      return updated;
    },
    [isDemo, rawUser]
  );

  const setAvatarUrl = useCallback(
    async (file) => {
      if (!file) return;
      const objectUrl = URL.createObjectURL(file);
      setUser((current) => {
        if (!current) return current;
        return { ...current, avatarUrl: objectUrl };
      });
      if (!isDemo && rawUser && supabase) {
        // For local preview, update local state
        setProfile((current) => ({ ...current, avatar_url: objectUrl }));
      }
    },
    [isDemo, rawUser]
  );

  const value = useMemo(
    () => ({
      session,
      rawUser,
      user,
      profile,
      loading,
      isDemo,
      supabaseEnabled,
      signIn,
      signUp,
      signInDemo,
      signOut,
      updateProfile,
      setAvatarUrl,
    }),
    [
      session,
      rawUser,
      user,
      profile,
      loading,
      isDemo,
      signIn,
      signUp,
      signInDemo,
      signOut,
      updateProfile,
      setAvatarUrl,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

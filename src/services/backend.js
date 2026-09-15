import { supabase, supabaseEnabled } from "../lib/supabase";

export const mapEvent = (x, currentUserId = null) => {
  const rsvps = x.event_rsvps || [];
  const rsvpCount = rsvps.length;
  const isRsvpd = currentUserId ? rsvps.some((r) => r.profile_id === currentUserId) : Boolean(x.rsvp);

  let displayDate = x.event_date;
  if (x.event_date && !Number.isNaN(new Date(x.event_date).getTime())) {
    displayDate = new Date(`${x.event_date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  let displayTime = x.event_time;
  if (x.event_time && x.event_time.includes(":")) {
    const parts = x.event_time.split(":");
    const hour = parseInt(parts[0], 10);
    const minute = parts[1];
    const ampm = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 || 12;
    displayTime = `${h12}:${minute} ${ampm}`;
  }

  return {
    ...x,
    date: displayDate || x.event_date,
    time: displayTime || x.event_time,
    rsvp: isRsvpd,
    rsvpCount,
  };
};

export const mapItem = (x) => {
  let displayDate = "Recent";
  if (x.item_date) {
    displayDate = new Date(`${x.item_date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } else if (x.created_at) {
    displayDate = new Date(x.created_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  return {
    ...x,
    type: x.item_type || x.type,
    date: displayDate,
    isClaimed: Boolean(x.claimed_by),
  };
};

export const mapIssue = (x) => {
  let displayCreated = "Recent";
  if (x.created_at && !Number.isNaN(new Date(x.created_at).getTime())) {
    displayCreated = new Date(x.created_at).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  const updates = (x.issue_updates || []).map((u) => ({
    id: u.id,
    status: u.status,
    message: u.message || u.note || "",
    created_at: u.created_at,
    date: u.created_at
      ? new Date(u.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Recent",
  }));

  return {
    ...x,
    title: x.title || `${x.category} Report`,
    created: displayCreated,
    updates,
  };
};

export const mapNotification = (x) => {
  let displayTime = "Just now";
  if (x.created_at) {
    const diffMs = Date.now() - new Date(x.created_at).getTime();
    if (!Number.isNaN(diffMs)) {
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) {
        displayTime = "Just now";
      } else if (diffMins < 60) {
        displayTime = `${diffMins}m ago`;
      } else if (diffHours < 24) {
        displayTime = `${diffHours}h ago`;
      } else if (diffDays === 1) {
        displayTime = "Yesterday";
      } else {
        displayTime = new Date(x.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    }
  }

  return {
    id: x.id,
    user_id: x.user_id || x.profile_id,
    type: x.type || "info",
    title: x.title,
    message: x.message || x.body || "",
    read: Boolean(x.read || x.read_at),
    created_at: x.created_at,
    time: displayTime,
  };
};

export const backend = {
  enabled: supabaseEnabled,

  async events(userId = null) {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        event_rsvps (
          profile_id,
          status
        )
      `)
      .order("event_date", { ascending: true });
    if (error) throw error;
    return (data || []).map((ev) => mapEvent(ev, userId));
  },

  async getEvent(eventId, userId = null) {
    if (!supabase || !eventId) return null;
    const { data, error } = await supabase
      .from("events")
      .select(`
        *,
        event_rsvps (
          profile_id,
          status
        )
      `)
      .eq("id", eventId)
      .maybeSingle();
    if (error || !data) return null;
    return mapEvent(data, userId);
  },

  async createEvent(eventData, userId) {
    if (!supabase) return null;
    const payload = {
      title: eventData.title,
      description: eventData.description,
      category: eventData.category,
      location: eventData.location,
      event_date: eventData.event_date,
      event_time: eventData.event_time || null,
      end_date: eventData.end_date || null,
      end_time: eventData.end_time || null,
      image_url: eventData.image_url || null,
      created_by: userId,
    };

    const { data, error } = await supabase
      .from("events")
      .insert(payload)
      .select(`
        *,
        event_rsvps (
          profile_id,
          status
        )
      `)
      .single();
    if (error) throw error;
    return mapEvent(data, userId);
  },

  async toggleRsvp(eventId, userId, currentlyRsvpd) {
    if (!supabase) return null;

    if (currentlyRsvpd) {
      const { error } = await supabase
        .from("event_rsvps")
        .delete()
        .match({ event_id: eventId, profile_id: userId });
      if (error) throw error;
      return { rsvp: false };
    } else {
      const { data, error } = await supabase
        .from("event_rsvps")
        .upsert(
          { event_id: eventId, profile_id: userId, status: "going" },
          { onConflict: "event_id,profile_id" }
        )
        .select()
        .single();
      if (error) throw error;
      return { rsvp: true, data };
    }
  },

  async rsvp(eventId, userId) {
    if (!supabase) return null;
    return this.toggleRsvp(eventId, userId, false);
  },

  async items() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("lost_found_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapItem);
  },

  async getItem(itemId) {
    if (!supabase || !itemId) return null;
    const { data, error } = await supabase
      .from("lost_found_items")
      .select("*")
      .eq("id", itemId)
      .maybeSingle();
    if (error || !data) return null;
    return mapItem(data);
  },

  async postItem(d, userId) {
    if (!supabase) return null;
    const payload = {
      name: d.name,
      item_type: d.type,
      category: d.category || "Personal",
      location: d.location,
      description: d.description,
      reported_by: userId,
      item_date: d.date || new Date().toISOString().split("T")[0],
      image_url: d.image_url || null,
    };
    const { data, error } = await supabase
      .from("lost_found_items")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data ? mapItem(data) : null;
  },

  async claimItem(itemId, userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("lost_found_items")
      .update({
        claimed_by: userId,
        claimed_at: new Date().toISOString(),
      })
      .eq("id", itemId)
      .select()
      .single();
    if (error) throw error;
    return data ? mapItem(data) : null;
  },

  async unclaimItem(itemId, userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("lost_found_items")
      .update({
        claimed_by: null,
        claimed_at: null,
      })
      .eq("id", itemId)
      .eq("claimed_by", userId)
      .select()
      .single();
    if (error) throw error;
    return data ? mapItem(data) : null;
  },

  async issues(userId = null) {
    if (!supabase) return [];
    let query = supabase
      .from("issues")
      .select(`
        *,
        issue_updates (
          id,
          issue_id,
          status,
          note,
          message,
          created_at
        )
      `)
      .order("created_at", { ascending: false });

    if (userId) {
      query = query.eq("reported_by", userId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(mapIssue);
  },

  async createIssue(d, userId) {
    if (!supabase) return null;
    const payload = {
      title: d.title,
      category: d.category,
      location: d.location,
      priority: d.priority || "Medium",
      description: d.description,
      image_url: d.image_url || null,
      status: "Open",
      reported_by: userId,
    };
    const { data, error } = await supabase
      .from("issues")
      .insert(payload)
      .select(`
        *,
        issue_updates (
          id,
          issue_id,
          status,
          note,
          message,
          created_at
        )
      `)
      .single();
    if (error) throw error;
    return data ? mapIssue(data) : null;
  },

  async reportIssue(d, userId) {
    return this.createIssue(d, userId);
  },

  async getIssue(issueId) {
    if (!supabase || !issueId) return null;
    const { data, error } = await supabase
      .from("issues")
      .select(`
        *,
        issue_updates (
          id,
          issue_id,
          status,
          note,
          message,
          created_at,
          created_by
        )
      `)
      .eq("id", issueId)
      .single();
    if (error) throw error;
    return data ? mapIssue(data) : null;
  },

  async allIssues() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("issues")
      .select(`
        *,
        issue_updates (
          id,
          issue_id,
          status,
          note,
          message,
          created_at,
          created_by
        )
      `)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapIssue);
  },

  async updateIssueStatus(issueId, newStatus, staffUserId, note = "") {
    if (!supabase) return null;
    const { error: issueError } = await supabase
      .from("issues")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", issueId);
    if (issueError) throw issueError;

    if (staffUserId && note.trim()) {
      const messageText = note.trim();
      const { error: updateError } = await supabase
        .from("issue_updates")
        .insert({
          issue_id: issueId,
          status: newStatus,
          message: messageText,
          note: messageText,
          created_by: staffUserId,
          user_id: staffUserId,
        });
      if (updateError) {
        console.warn("Failed to insert issue update log:", updateError);
      }
    }

    return this.getIssue(issueId);
  },

  async addIssueUpdate(issueId, { status, message, staffUserId }) {
    if (!supabase) return null;
    const updatePayload = {
      issue_id: issueId,
      status: status || "Open",
      message: message.trim(),
      note: message.trim(),
      created_by: staffUserId,
      user_id: staffUserId,
    };
    const { error: updateError } = await supabase
      .from("issue_updates")
      .insert(updatePayload);
    if (updateError) throw updateError;

    if (status) {
      await supabase
        .from("issues")
        .update({
          status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", issueId);
    }

    return this.getIssue(issueId);
  },

  async assignIssue(issueId, assignedToUserId) {
    if (!supabase) return null;
    const { error } = await supabase
      .from("issues")
      .update({
        assigned_to: assignedToUserId || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", issueId);
    if (error) throw error;
    return this.getIssue(issueId);
  },

  async getStaffMembers() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, role, avatar_url")
      .in("role", ["staff", "admin"])
      .order("full_name");
    if (error) return [];
    return data || [];
  },

  async getIssueUpdates(issueId) {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("issue_updates")
      .select("*")
      .eq("issue_id", issueId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data || [];
  },

  async getProfile(userId) {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updateProfile(userId, updates) {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async notifications(userId) {
    if (!supabase || !userId) return [];
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .or(`user_id.eq.${userId},profile_id.eq.${userId}`)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapNotification);
  },

  async markNotificationRead(notificationId, userId) {
    if (!supabase || !notificationId) return null;
    let query = supabase
      .from("notifications")
      .update({
        read: true,
        read_at: new Date().toISOString(),
      })
      .eq("id", notificationId);

    if (userId) {
      query = query.or(`user_id.eq.${userId},profile_id.eq.${userId}`);
    }

    const { data, error } = await query.select().maybeSingle();
    if (error) throw error;
    return data ? mapNotification(data) : null;
  },

  async markAllNotificationsRead(userId) {
    if (!supabase || !userId) return [];
    const { data, error } = await supabase
      .from("notifications")
      .update({
        read: true,
        read_at: new Date().toISOString(),
      })
      .or(`user_id.eq.${userId},profile_id.eq.${userId}`)
      .eq("read", false)
      .select();
    if (error) throw error;
    return (data || []).map(mapNotification);
  },

  subscribeNotifications(userId, { onInsert, onUpdate, onDelete } = {}) {
    if (!supabase || !userId) return () => {};

    const channelName = `notifications-${userId}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          const record = payload.new || payload.old;
          const targetUser = record?.user_id || record?.profile_id;
          // Strictly ensure this event is for the authenticated user
          if (targetUser && targetUser !== userId) return;

          if (payload.eventType === "INSERT" && onInsert) {
            onInsert(mapNotification(payload.new));
          } else if (payload.eventType === "UPDATE" && onUpdate) {
            onUpdate(mapNotification(payload.new));
          } else if (payload.eventType === "DELETE" && onDelete) {
            onDelete(payload.old?.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeIssues(userId, { onUpdate } = {}) {
    if (!supabase || !userId) return () => {};

    const channelName = `issues-${userId}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "issues",
        },
        (payload) => {
          const record = payload.new;
          if (record?.reported_by && record.reported_by !== userId) return;
          if (onUpdate) {
            onUpdate(mapIssue(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeAllIssues({ onInsert, onUpdate, onDelete } = {}) {
    if (!supabase) return () => {};

    const channelName = `admin-issues-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "issues",
        },
        async (payload) => {
          if (payload.eventType === "INSERT" && onInsert) {
            const fresh = await this.getIssue(payload.new.id);
            onInsert(fresh || mapIssue(payload.new));
          } else if (payload.eventType === "UPDATE" && onUpdate) {
            const fresh = await this.getIssue(payload.new.id);
            onUpdate(fresh || mapIssue(payload.new));
          } else if (payload.eventType === "DELETE" && onDelete) {
            onDelete(payload.old?.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeEvents(userId = null, { onInsert, onUpdate, onDelete } = {}) {
    if (!supabase) return () => {};

    const channelName = `events-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "events",
        },
        async (payload) => {
          try {
            if (payload.eventType === "INSERT" && onInsert) {
              const fresh = await backend.getEvent(payload.new.id, userId);
              onInsert(fresh || mapEvent(payload.new, userId));
            } else if (payload.eventType === "UPDATE" && onUpdate) {
              const fresh = await backend.getEvent(payload.new.id, userId);
              onUpdate(fresh || mapEvent(payload.new, userId));
            } else if (payload.eventType === "DELETE" && onDelete) {
              onDelete(payload.old?.id);
            }
          } catch {
            // Realtime errors must not crash the application
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeEventRsvps({ onInsert, onDelete, onUpdate } = {}) {
    if (!supabase) return () => {};

    const channelName = `event-rsvps-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "event_rsvps",
        },
        (payload) => {
          try {
            if (payload.eventType === "INSERT" && onInsert) {
              onInsert(payload.new);
            } else if (payload.eventType === "DELETE" && onDelete) {
              onDelete(payload.old);
            } else if (payload.eventType === "UPDATE" && onUpdate) {
              onUpdate(payload.new);
            }
          } catch {
            // Realtime errors must not crash the application
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribeItems({ onInsert, onUpdate, onDelete } = {}) {
    if (!supabase) return () => {};

    const channelName = `items-live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "lost_found_items",
        },
        (payload) => {
          try {
            if (payload.eventType === "INSERT" && onInsert) {
              onInsert(mapItem(payload.new));
            } else if (payload.eventType === "UPDATE" && onUpdate) {
              onUpdate(mapItem(payload.new));
            } else if (payload.eventType === "DELETE" && onDelete) {
              onDelete(payload.old?.id);
            }
          } catch {
            // Realtime errors must not crash the application
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  subscribe() {
    return () => {};
  },
};

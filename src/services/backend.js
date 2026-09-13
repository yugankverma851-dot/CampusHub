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

const mapItem = (x) => ({
  ...x,
  type: x.item_type,
  date: new Date(x.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
});

const mapIssue = (x) => ({
  ...x,
  created: new Date(x.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
});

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

  async postItem(d, userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("lost_found_items")
      .insert({
        name: d.name,
        item_type: d.type,
        category: d.category,
        location: d.location,
        description: d.description,
        reported_by: userId,
      })
      .select()
      .single();
    if (error) throw error;
    return data ? mapItem(data) : null;
  },

  async issues() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("issues")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(mapIssue);
  },

  async reportIssue(d, userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("issues")
      .insert({
        category: d.category,
        location: d.location,
        priority: d.priority,
        description: d.description,
        reported_by: userId,
      })
      .select()
      .single();
    if (error) throw error;
    return data ? mapIssue(data) : null;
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

  subscribe() {
    return () => {};
  },
};

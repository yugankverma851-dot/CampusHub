import { supabase, supabaseEnabled } from "../lib/supabase";

const mapEvent = (x) => ({
  ...x,
  date: x.event_date,
  time: x.event_time,
  rsvp: false,
});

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

  async events() {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true });
    if (error) throw error;
    return (data || []).map(mapEvent);
  },

  async rsvp(eventId, userId) {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("event_rsvps")
      .upsert(
        { event_id: eventId, profile_id: userId, status: "going" },
        { onConflict: "event_id,profile_id" }
      )
      .select()
      .single();
    if (error) throw error;
    return data;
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

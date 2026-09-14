import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock3, MapPin, Plus, Search, Send, X, Users, AlertCircle } from "lucide-react";
import { Button, Card, Badge, Empty } from "../components/ui";
import { useData } from "../data/AppData";
import ImageUploadField from "../components/ImageUploadField";
import { uploadMedia } from "../services/storage";

const cats = ["All", "Technology", "Workshop", "Culture", "Career", "Social", "Academic"];

function Header({ eyebrow, title, text, action }) {
  return (
    <div className="workflow-head">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action}
    </div>
  );
}

function Filters({ query, setQuery, options, value, setValue, placeholder }) {
  return (
    <div className="filters">
      <label>
        <Search size={17} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} />
      </label>
      <select value={value} onChange={(event) => setValue(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div className="modal-bg" onClick={onClose} role="presentation">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="close" onClick={onClose}>
          <X />
        </button>
        {children}
      </motion.div>
    </div>
  );
}

function EventCreateModal({ close, submit }) {
  const { user, demoMode } = useData();
  const [d, setD] = useState({
    title: "",
    category: "Technology",
    location: "",
    event_date: "",
    event_time: "",
    end_date: "",
    end_time: "",
    image_url: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const change = (event) => setD({ ...d, [event.target.name]: event.target.value });

  async function send(event) {
    event.preventDefault();
    if (!d.title.trim()) {
      setError("Please provide an event title.");
      return;
    }
    if (!d.location.trim()) {
      setError("Please specify the campus location.");
      return;
    }
    if (!d.event_date) {
      setError("Please select the event start date.");
      return;
    }
    if (!d.event_time) {
      setError("Please specify the event start time.");
      return;
    }
    if (!d.description.trim()) {
      setError("Please provide a description for students.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      let finalImageUrl = imageUrl.trim() || d.image_url.trim() || null;
      if (imageFile) {
        const uploaded = await uploadMedia(imageFile, "events", user?.id, { isDemo: demoMode });
        finalImageUrl = uploaded.url;
      }
      await submit({ ...d, image_url: finalImageUrl });
      close();
    } catch (err) {
      setError(err?.message || "Failed to create event. Please verify all details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal onClose={close}>
      <h2>Create a Campus Event</h2>
      <p className="modal-sub">Publish an event to the campus community calendar.</p>
      <form className="form" onSubmit={send}>
        {error && (
          <div className="auth-error-banner" role="alert">
            <AlertCircle size={16} />
            <p>{error}</p>
          </div>
        )}
        <div className="form-group">
          <label>Event Title *</label>
          <input
            name="title"
            placeholder="e.g. AI & Robotics Demo Day"
            value={d.title}
            onChange={change}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label>Category *</label>
            <select name="category" value={d.category} onChange={change} disabled={submitting}>
              <option value="Technology">Technology</option>
              <option value="Workshop">Workshop</option>
              <option value="Culture">Culture</option>
              <option value="Career">Career</option>
              <option value="Social">Social</option>
              <option value="Academic">Academic</option>
            </select>
          </div>
          <div className="form-group">
            <label>Location *</label>
            <input
              name="location"
              placeholder="e.g. Auditorium 2 · Block 12"
              value={d.location}
              onChange={change}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label>Start Date *</label>
            <input
              name="event_date"
              type="date"
              value={d.event_date}
              onChange={change}
              disabled={submitting}
              required
            />
          </div>
          <div className="form-group">
            <label>Start Time *</label>
            <input
              name="event_time"
              type="time"
              value={d.event_time}
              onChange={change}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label>End Date (optional)</label>
            <input
              name="end_date"
              type="date"
              value={d.end_date}
              onChange={change}
              disabled={submitting}
            />
          </div>
          <div className="form-group">
            <label>End Time (optional)</label>
            <input
              name="end_time"
              type="time"
              value={d.end_time}
              onChange={change}
              disabled={submitting}
            />
          </div>
        </div>

        <ImageUploadField
          label="Cover Image (optional)"
          file={imageFile}
          onFileChange={setImageFile}
          url={imageUrl}
          onUrlChange={setImageUrl}
          disabled={submitting}
          helperText="Upload event poster or banner (JPEG, PNG, WebP, GIF up to 5MB)."
        />

        <div className="form-group">
          <label>Description *</label>
          <textarea
            name="description"
            placeholder="Provide event details, schedule, requirements, or agenda..."
            value={d.description}
            onChange={change}
            disabled={submitting}
            required
          />
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting ? "Publishing event…" : "Publish Event"}
        </Button>
      </form>
    </Modal>
  );
}

export function EventsPage() {
  const { events, rsvp, createEvent, eventsLoading, error, demoMode } = useData();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [feedback, setFeedback] = useState("");

  const list = useMemo(
    () =>
      events.filter(
        (event) =>
          (cat === "All" || event.category === cat) &&
          (event.title.toLowerCase().includes(q.toLowerCase()) ||
            (event.location && event.location.toLowerCase().includes(q.toLowerCase())) ||
            (event.description && event.description.toLowerCase().includes(q.toLowerCase())))
      ),
    [events, q, cat]
  );
  const selected = events.find((event) => event.id === selectedId);

  async function handleRsvp(id) {
    const target = events.find((e) => e.id === id);
    const willBeRsvpd = !target?.rsvp;
    try {
      await rsvp(id);
      setFeedback(willBeRsvpd ? "RSVP confirmed! Added to your campus schedule." : "RSVP cancelled.");
      setTimeout(() => setFeedback(""), 3500);
    } catch {
      setFeedback("Could not update RSVP. Please try again.");
      setTimeout(() => setFeedback(""), 3500);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header
        eyebrow={demoMode ? "CAMPUS CALENDAR · DEMO MODE" : "CAMPUS CALENDAR · LIVE DATABASE"}
        title="Discover what’s next"
        text="Find thoughtful ways to learn, meet, and make things happen on campus."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus size={16} />
            Create event
          </Button>
        }
      />

      {feedback && (
        <div className="auth-success-banner event-feedback-banner" role="status">
          <CheckCircle2 size={16} />
          <p>{feedback}</p>
        </div>
      )}

      {error && (
        <div className="status-bar error event-error-bar">
          {error}
        </div>
      )}

      <Filters
        query={q}
        setQuery={setQ}
        options={cats}
        value={cat}
        setValue={setCat}
        placeholder="Search events, topics, or locations"
      />

      {eventsLoading ? (
        <div className="workflow-grid">
          {[1, 2, 3, 4].map((n) => (
            <Card key={n} className="event-skeleton-card">
              <div className="event-skeleton-content">
                <div className="skeleton-badge" />
                <div className="skeleton-title" />
                <div className="skeleton-text" />
                <div className="skeleton-row" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="workflow-grid">
          {list.map((event) => (
            <Card key={event.id}>
              <article className="event-full">
                {event.image_url && (
                  <img src={event.image_url} alt="" className="event-card-cover" />
                )}
                <Badge>{event.category}</Badge>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
                <div>
                  <span>
                    <CalendarDays /> {event.date} · {event.time}
                  </span>
                  <span>
                    <MapPin /> {event.location}
                  </span>
                  <span>
                    <Users size={14} /> {event.rsvpCount || 0}{" "}
                    {event.rsvpCount === 1 ? "student attending" : "students attending"}
                  </span>
                </div>
                <footer>
                  <button type="button" className="link-button" onClick={() => setSelectedId(event.id)}>
                    View details
                  </button>
                  <Button
                    className={event.rsvp ? "rsvp-confirmed-btn" : ""}
                    onClick={() => handleRsvp(event.id)}
                    title={event.rsvp ? "Click to cancel RSVP" : "Click to RSVP"}
                  >
                    {event.rsvp ? (
                      <>
                        <CheckCircle2 size={16} />
                        RSVP confirmed
                      </>
                    ) : (
                      <>
                        RSVP <Send size={16} />
                      </>
                    )}
                  </Button>
                </footer>
              </article>
            </Card>
          ))}
        </div>
      )}

      {!eventsLoading && !list.length && (
        <Empty
          title={q || cat !== "All" ? "No events match those filters." : "No campus events scheduled yet."}
        />
      )}

      {createOpen && (
        <EventCreateModal
          close={() => setCreateOpen(false)}
          submit={createEvent}
        />
      )}

      <AnimatePresence>
        {selected && (
          <Modal onClose={() => setSelectedId(null)}>
            {selected.image_url && (
              <img src={selected.image_url} alt="" className="event-modal-cover" />
            )}
            <Badge>{selected.category}</Badge>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <p>
              <Clock3 /> {selected.date} · {selected.time}
              {selected.end_time ? ` – ${selected.end_time}` : ""}
            </p>
            <p>
              <MapPin /> {selected.location}
            </p>
            <p>
              <Users size={15} /> <strong>{selected.rsvpCount || 0}</strong>{" "}
              {selected.rsvpCount === 1 ? "student attending" : "students attending"}
            </p>
            <Button
              className={selected.rsvp ? "rsvp-cancel-btn" : ""}
              onClick={() => handleRsvp(selected.id)}
            >
              {selected.rsvp ? "Cancel RSVP" : "Confirm RSVP"}
            </Button>
          </Modal>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ItemForm({ close, submit }) {
  const { user, demoMode } = useData();
  const [d, setD] = useState({
    name: "",
    type: "Lost",
    category: "Personal",
    location: "",
    date: new Date().toISOString().split("T")[0],
    image_url: "",
    description: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const change = (event) => setD({ ...d, [event.target.name]: event.target.value });

  async function send(event) {
    event.preventDefault();
    if (!d.name.trim()) {
      setError("Please provide an item name.");
      return;
    }
    if (!d.location.trim()) {
      setError("Please specify where the item was lost or found.");
      return;
    }
    if (!d.date) {
      setError("Please provide the date.");
      return;
    }
    if (!d.description.trim()) {
      setError("Please provide a description to help identify the item.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      let finalImageUrl = imageUrl.trim() || d.image_url.trim() || null;
      if (imageFile) {
        const uploaded = await uploadMedia(imageFile, "lost-found", user?.id, { isDemo: demoMode });
        finalImageUrl = uploaded.url;
      }
      await submit({ ...d, image_url: finalImageUrl });
      close();
    } catch (err) {
      setError(err?.message || "Failed to post item. Please verify details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal onClose={close}>
      <h2>Post a lost or found item</h2>
      <p className="modal-sub">Help reunite lost belongings with their campus owners.</p>
      <form className="form" onSubmit={send}>
        {error && (
          <div className="auth-error-banner" role="alert">
            <AlertCircle size={16} />
            <p>{error}</p>
          </div>
        )}
        <div className="form-group">
          <label>Item Name *</label>
          <input
            name="name"
            placeholder="e.g. Black Casio Scientific Calculator"
            value={d.name}
            onChange={change}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label>Item Status *</label>
            <select name="type" value={d.type} onChange={change} disabled={submitting}>
              <option value="Lost">Lost (Looking for it)</option>
              <option value="Found">Found (Discovered item)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Category *</label>
            <select name="category" value={d.category} onChange={change} disabled={submitting}>
              <option value="Personal">Personal</option>
              <option value="Academic">Academic</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Cards & IDs">Cards & IDs</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label>Campus Location *</label>
            <input
              name="location"
              placeholder="e.g. Central Library, 2nd floor"
              value={d.location}
              onChange={change}
              disabled={submitting}
              required
            />
          </div>
          <div className="form-group">
            <label>Date *</label>
            <input
              name="date"
              type="date"
              value={d.date}
              onChange={change}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <ImageUploadField
          label="Item Photo (optional)"
          file={imageFile}
          onFileChange={setImageFile}
          url={imageUrl}
          onUrlChange={setImageUrl}
          disabled={submitting}
          helperText="Clear photo helps identify the item (JPEG, PNG, WebP, GIF up to 5MB)."
        />

        <div className="form-group">
          <label>Detailed Description *</label>
          <textarea
            name="description"
            placeholder="Color, brand, identifying stickers, condition, or contact hints..."
            value={d.description}
            onChange={change}
            disabled={submitting}
            required
          />
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting ? "Posting item…" : "Post Item"}
        </Button>
      </form>
    </Modal>
  );
}

export function LostFoundPage() {
  const { items, postItem, claimItem, unclaimItem, itemsLoading, error, demoMode, user } = useData();
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [claiming, setClaiming] = useState(false);

  const list = useMemo(
    () =>
      items.filter(
        (item) =>
          (type === "All" || item.type === type) &&
          (item.name.toLowerCase().includes(q.toLowerCase()) ||
            (item.location && item.location.toLowerCase().includes(q.toLowerCase())) ||
            (item.description && item.description.toLowerCase().includes(q.toLowerCase())) ||
            (item.category && item.category.toLowerCase().includes(q.toLowerCase())))
      ),
    [items, q, type]
  );
  const selected = items.find((item) => item.id === selectedId);

  async function handleClaim(id) {
    setClaiming(true);
    try {
      await claimItem(id);
      setFeedback("Item marked as claimed / resolved.");
      setTimeout(() => setFeedback(""), 4000);
    } catch (err) {
      setFeedback(err?.message || "Failed to update item status.");
      setTimeout(() => setFeedback(""), 4000);
    } finally {
      setClaiming(false);
    }
  }

  async function handleUnclaim(id) {
    setClaiming(true);
    try {
      await unclaimItem(id);
      setFeedback("Claim released.");
      setTimeout(() => setFeedback(""), 4000);
    } catch (err) {
      setFeedback(err?.message || "Failed to release claim.");
      setTimeout(() => setFeedback(""), 4000);
    } finally {
      setClaiming(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header
        eyebrow={demoMode ? "COMMUNITY BOARD · DEMO MODE" : "COMMUNITY BOARD · LIVE DATABASE"}
        title="Lost & Found"
        text="A simple place to help belongings find their way home."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Post item
          </Button>
        }
      />

      {feedback && (
        <div className="auth-success-banner event-feedback-banner" role="status">
          <CheckCircle2 size={16} />
          <p>{feedback}</p>
        </div>
      )}

      {error && (
        <div className="status-bar error event-error-bar">
          {error}
        </div>
      )}

      <Filters
        query={q}
        setQuery={setQ}
        options={["All", "Lost", "Found"]}
        value={type}
        setValue={setType}
        placeholder="Search items, categories, or locations"
      />

      {itemsLoading ? (
        <div className="item-list">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="event-skeleton-card">
              <div className="event-skeleton-content">
                <div className="skeleton-badge" />
                <div className="skeleton-title" />
                <div className="skeleton-text" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="item-list">
          {list.map((item) => (
            <Card key={item.id}>
              <div className="item-full">
                <span className={item.type === "Found" ? "found-icon" : "lost-icon"}>
                  {item.type === "Found" ? <CheckCircle2 /> : <Search />}
                </span>
                <div>
                  <div className="item-badges-row">
                    <Badge>{item.type}</Badge>
                    {item.isClaimed && (
                      <Badge className="badge-claimed">Claimed</Badge>
                    )}
                  </div>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <small>
                    <MapPin /> {item.location} · {item.date} · {item.category}
                  </small>
                </div>
                <button
                  type="button"
                  className="link-button"
                  onClick={() => setSelectedId(item.id)}
                >
                  Details
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {!itemsLoading && !list.length && (
        <Empty title={q || type !== "All" ? "No items match those filters." : "No lost or found items posted yet."} />
      )}

      {open && <ItemForm close={() => setOpen(false)} submit={postItem} />}

      {selected && (
        <Modal
          onClose={() => {
            setSelectedId(null);
          }}
        >
          {selected.image_url && (
            <img src={selected.image_url} alt="" className="event-modal-cover" />
          )}
          <div className="item-badges-row">
            <Badge>{selected.type}</Badge>
            {selected.isClaimed && (
              <Badge className="badge-claimed">Claimed</Badge>
            )}
          </div>
          <h2>{selected.name}</h2>
          <p>{selected.description}</p>
          <p>
            <MapPin /> {selected.location} · {selected.date} · {selected.category}
          </p>

          {selected.isClaimed ? (
            <div className="item-claim-status-box">
              <p className="success">
                {selected.claimed_by === user?.id
                  ? "You marked this item as claimed / resolved."
                  : "This item has been marked as claimed."}
              </p>
              {selected.claimed_by === user?.id && (
                <Button
                  className="rsvp-cancel-btn"
                  onClick={() => handleUnclaim(selected.id)}
                  disabled={claiming}
                >
                  {claiming ? "Releasing…" : "Release claim"}
                </Button>
              )}
            </div>
          ) : (
            <Button onClick={() => handleClaim(selected.id)} disabled={claiming}>
              {claiming
                ? "Updating…"
                : selected.type === "Found"
                ? "Claim this item"
                : "I found this item"}
            </Button>
          )}
        </Modal>
      )}
    </motion.div>
  );
}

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

export function IssuePage() {
  const { issues, createIssue, issuesLoading, demoMode, user } = useData();
  const [d, setD] = useState({
    title: "",
    category: "Facilities",
    location: "",
    priority: "Medium",
    description: "",
    photoName: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [feedback, setFeedback] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const selected = issues.find((issue) => issue.id === selectedId);

  async function send(event) {
    event.preventDefault();
    if (!d.title.trim()) {
      setFormError("Please enter a title for the issue.");
      return;
    }
    if (!d.location.trim()) {
      setFormError("Please specify the location of the issue.");
      return;
    }
    if (!d.description.trim()) {
      setFormError("Please describe the issue in detail.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    setFeedback("");

    try {
      let finalImageUrl = imageUrl.trim() || null;
      let photoName = d.photoName || "";
      if (imageFile) {
        photoName = imageFile.name;
        const uploaded = await uploadMedia(imageFile, "issues", user?.id, { isDemo: demoMode });
        finalImageUrl = uploaded.url;
      }
      await createIssue({
        ...d,
        image_url: finalImageUrl,
        photoName: photoName || (finalImageUrl ? "Attached image" : ""),
      });
      setFeedback("Report submitted successfully. Campus operations has been notified.");
      setD({
        title: "",
        category: "Facilities",
        location: "",
        priority: "Medium",
        description: "",
        photoName: "",
      });
      setImageFile(null);
      setImageUrl("");
      setTimeout(() => setFeedback(""), 5000);
    } catch (err) {
      setFormError(err?.message || "Failed to submit issue report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header
        eyebrow={demoMode ? "CAMPUS CARE · DEMO MODE" : "CAMPUS CARE · LIVE DATABASE"}
        title="Report an issue"
        text="Share maintenance, facilities, or safety issues directly with campus operations."
      />

      {feedback && (
        <div className="auth-success-banner event-feedback-banner" role="status">
          <CheckCircle2 size={16} />
          <p>{feedback}</p>
        </div>
      )}

      <div className="issue-layout">
        <Card>
          <form className="form" onSubmit={send}>
            <h2>New report</h2>
            {formError && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={16} />
                <p>{formError}</p>
              </div>
            )}

            <div className="form-group">
              <label>Issue Title *</label>
              <input
                placeholder="e.g. Broken AC unit in Lab 4"
                value={d.title}
                onChange={(event) => setD({ ...d, title: event.target.value })}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={d.category}
                  onChange={(event) => setD({ ...d, category: event.target.value })}
                  disabled={submitting}
                >
                  <option value="Facilities">Facilities</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Safety">Safety</option>
                  <option value="Academic">Academic</option>
                </select>
              </div>

              <div className="form-group">
                <label>Priority *</label>
                <select
                  value={d.priority}
                  onChange={(event) => setD({ ...d, priority: event.target.value })}
                  disabled={submitting}
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Location *</label>
              <input
                placeholder="e.g. Science Block B, Room 102"
                value={d.location}
                onChange={(event) => setD({ ...d, location: event.target.value })}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                placeholder="Describe the issue, specific hazard, or exact location..."
                value={d.description}
                onChange={(event) => setD({ ...d, description: event.target.value })}
                disabled={submitting}
                required
              />
            </div>

            <ImageUploadField
              label="Photo Evidence (optional)"
              file={imageFile}
              onFileChange={setImageFile}
              url={imageUrl}
              onUrlChange={setImageUrl}
              disabled={submitting}
              helperText="Add visual evidence to help facilities resolve the issue faster (JPEG, PNG, WebP, GIF up to 5MB)."
            />

            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting report…" : "Submit report"}
            </Button>
          </form>
        </Card>

        <Card>
          <h2>Recent reports ({issues.length})</h2>
          {issuesLoading ? (
            <div className="item-list">
              {[1, 2, 3].map((n) => (
                <div key={n} className="issue-skeleton-card">
                  <div className="skeleton-badge" />
                  <div className="skeleton-title" />
                  <div className="skeleton-row" />
                </div>
              ))}
            </div>
          ) : issues.length > 0 ? (
            <div className="issue-list-container">
              {issues.map((issue) => (
                <button
                  type="button"
                  className="issue-card"
                  key={issue.id}
                  onClick={() => setSelectedId(issue.id)}
                >
                  <div className="item-badges-row">
                    <Badge className={issueStatusClass(issue.status)}>{issue.status}</Badge>
                    <Badge className={priorityClass(issue.priority)}>{issue.priority}</Badge>
                    <Badge>{issue.category}</Badge>
                  </div>
                  <strong>{issue.title || `${issue.category} Report`}</strong>
                  <p>
                    <MapPin size={13} /> {issue.location} · {issue.created}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <p className="map-note">No campus reports submitted yet.</p>
          )}
        </Card>
      </div>

      {selected && (
        <Modal onClose={() => setSelectedId(null)}>
          <div className="item-badges-row">
            <Badge className={issueStatusClass(selected.status)}>{selected.status}</Badge>
            <Badge className={priorityClass(selected.priority)}>{selected.priority} Priority</Badge>
            <Badge>{selected.category}</Badge>
          </div>
          <h2>{selected.title || `${selected.category} Report`}</h2>
          <p>{selected.description}</p>
          <div className="issue-modal-meta">
            <span>
              <MapPin size={14} /> {selected.location}
            </span>
            <span>
              <Clock3 size={14} /> Reported {selected.created || "Recently"}
            </span>
          </div>
          {selected.image_url && (
            <img src={selected.image_url} alt="" className="event-modal-cover" />
          )}
          {selected.photoName && !selected.image_url && (
            <p className="success">Photo attached: {selected.photoName}</p>
          )}

          <div className="issue-modal-timeline-section">
            <div className="timeline">
              <span className="done">Reported</span>
              <span className={selected.status !== "Open" ? "done" : ""}>In Progress</span>
              <span className={selected.status === "Resolved" ? "done" : ""}>Resolved</span>
            </div>

            {selected.updates && selected.updates.length > 0 && (
              <div className="issue-updates-history">
                <p className="eyebrow">UPDATE LOG</p>
                {selected.updates.map((update) => (
                  <div key={update.id} className="issue-update-entry">
                    <span className={`status-dot ${String(update.status).toLowerCase().replace(/\s+/g, "-")}`} />
                    <div>
                      <div className="issue-update-header">
                        <strong>{update.status}</strong>
                        <small>{update.date}</small>
                      </div>
                      <p>{update.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <small className="issue-read-only-note">
              Status updates and work orders are managed by campus operations staff.
            </small>
          </div>
        </Modal>
      )}
    </motion.div>
  );
}

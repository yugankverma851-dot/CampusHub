import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock3, ImagePlus, MapPin, Plus, Search, Send, X, Users, AlertCircle } from "lucide-react";
import { Button, Card, Badge, Empty } from "../components/ui";
import { useData } from "../data/AppData";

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
      await submit(d);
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

        <div className="form-group">
          <label>Cover Image URL (optional)</label>
          <input
            name="image_url"
            type="url"
            placeholder="https://example.com/cover.jpg"
            value={d.image_url}
            onChange={change}
            disabled={submitting}
          />
        </div>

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

export function LostFoundPage() {
  const { items, postItem } = useData();
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [cta, setCta] = useState("");
  const list = items.filter((item) => (type === "All" || item.type === type) && item.name.toLowerCase().includes(q.toLowerCase()));
  const selected = items.find((item) => item.id === selectedId);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header
        eyebrow="COMMUNITY BOARD · DEMO DATA"
        title="Lost & Found"
        text="A simple place to help belongings find their way home."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Post item
          </Button>
        }
      />
      <Filters query={q} setQuery={setQ} options={["All", "Lost", "Found"]} value={type} setValue={setType} placeholder="Search items" />
      <div className="item-list">
        {list.map((item) => (
          <Card key={item.id}>
            <div className="item-full">
              <span className={item.type === "Found" ? "found-icon" : "lost-icon"}>
                {item.type === "Found" ? <CheckCircle2 /> : <Search />}
              </span>
              <div>
                <Badge>{item.type}</Badge>
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <small>
                  <MapPin /> {item.location} · {item.date} · {item.category}
                </small>
              </div>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setCta("");
                  setSelectedId(item.id);
                }}
              >
                Details
              </button>
            </div>
          </Card>
        ))}
      </div>
      {!list.length && <Empty title="No items match those filters." />}
      {open && <ItemForm close={() => setOpen(false)} submit={postItem} />}
      {selected && (
        <Modal
          onClose={() => {
            setSelectedId(null);
            setCta("");
          }}
        >
          <Badge>{selected.type}</Badge>
          <h2>{selected.name}</h2>
          <p>{selected.description}</p>
          <p>
            <MapPin /> {selected.location} · {selected.date}
          </p>
          {cta && <p className="success">{cta}</p>}
          <Button
            onClick={() =>
              setCta(
                selected.type === "Found"
                  ? "Message recorded in this demo. Contact details are not sent yet."
                  : "We’ll keep this note in the demo if a matching item appears.",
              )
            }
          >
            {selected.type === "Found" ? "Contact finder" : "I found this item"}
          </Button>
        </Modal>
      )}
    </motion.div>
  );
}

function ItemForm({ close, submit }) {
  const [d, setD] = useState({
    name: "",
    type: "Lost",
    category: "Personal",
    location: "",
    date: "",
    description: "",
  });
  const [error, setError] = useState("");

  const change = (event) => setD({ ...d, [event.target.name]: event.target.value });

  function send(event) {
    event.preventDefault();
    if (Object.values(d).some((value) => !value)) {
      setError("Please complete every field.");
      return;
    }
    submit(d);
    close();
  }

  return (
    <Modal onClose={close}>
      <h2>Post a lost or found item</h2>
      <form className="form" onSubmit={send}>
        {error && <p className="form-error">{error}</p>}
        <input name="name" placeholder="Item name" onChange={change} />
        <select name="type" onChange={change}>
          <option>Lost</option>
          <option>Found</option>
        </select>
        <input name="category" placeholder="Category" onChange={change} />
        <input name="location" placeholder="Location" onChange={change} />
        <input name="date" type="date" onChange={change} />
        <textarea name="description" placeholder="Helpful description" onChange={change} />
        <Button type="submit">Post item</Button>
      </form>
    </Modal>
  );
}

export function IssuePage() {
  const { issues, reportIssue } = useData();
  const [d, setD] = useState({ category: "Facilities", location: "", priority: "Medium", description: "", photoName: "" });
  const [preview, setPreview] = useState("");
  const [ok, setOk] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const selected = issues.find((issue) => issue.id === selectedId);

  function send(event) {
    event.preventDefault();
    if (!d.location || !d.description) return;
    reportIssue(d);
    setOk(true);
    setD({ category: "Facilities", location: "", priority: "Medium", description: "", photoName: "" });
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Header eyebrow="CAMPUS CARE · DEMO DATA" title="Report an issue" text="Share a clear report so it can be tracked locally in this demo." />
      <div className="issue-layout">
        <Card>
          <form className="form" onSubmit={send}>
            <h2>New report</h2>
            {ok && <p className="success">Report added to your local activity.</p>}
            <select value={d.category} onChange={(event) => setD({ ...d, category: event.target.value })}>
              <option>Facilities</option>
              <option>Utilities</option>
              <option>Safety</option>
              <option>Academic</option>
            </select>
            <input placeholder="Location" value={d.location} onChange={(event) => setD({ ...d, location: event.target.value })} />
            <select value={d.priority} onChange={(event) => setD({ ...d, priority: event.target.value })}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
            <textarea placeholder="Describe the issue" value={d.description} onChange={(event) => setD({ ...d, description: event.target.value })} />
            <label className="upload">
              <ImagePlus />
              <span>{d.photoName || "Add photo (saved on this device only)"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (preview) URL.revokeObjectURL(preview);
                  setPreview(URL.createObjectURL(file));
                  setD({ ...d, photoName: file.name });
                }}
              />
            </label>
            {preview && <img src={preview} alt="" className="photo-preview" />}
            <Button type="submit">Submit report</Button>
          </form>
        </Card>
        <Card>
          <h2>Recent reports</h2>
          {issues.map((issue) => (
            <button type="button" className="issue-card" key={issue.id} onClick={() => setSelectedId(issue.id)}>
              <Badge>{issue.status}</Badge>
              <strong>{issue.category}</strong>
              <p>{issue.location}</p>
            </button>
          ))}
        </Card>
      </div>
      {selected && (
        <Modal onClose={() => setSelectedId(null)}>
          <Badge>{selected.status}</Badge>
          <h2>{selected.category} report</h2>
          <p>{selected.description}</p>
          <p>
            <MapPin /> {selected.location}
          </p>
          {selected.photoName && <p className="success">Photo attached in demo: {selected.photoName}</p>}
          <div className="timeline">
            <span className="done">Reported</span>
            <span className={selected.status !== "Open" ? "done" : ""}>In progress</span>
            <span className={selected.status === "Resolved" ? "done" : ""}>Resolved</span>
          </div>
        </Modal>
      )}
    </motion.div>
  );
}

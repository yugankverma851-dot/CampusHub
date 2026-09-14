import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Search,
  Filter,
  UserCheck,
  MapPin,
  Send,
  Layers,
  ChevronRight,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Card, Button, Badge } from "../components/ui";
import { useData } from "../data/AppData";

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
  if (s === "acknowledged") return "badge-status-acknowledged";
  return "badge-status-open";
}

export default function AdminPage() {
  const {
    allIssues,
    allIssuesLoading,
    updateIssueStatus,
    addIssueUpdate,
    assignIssue,
    staffMembers,
    refreshAllIssues,
    demoMode,
  } = useData();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  // Modal actions state
  const [updateMessage, setUpdateMessage] = useState("");
  const [selectedNextStatus, setSelectedNextStatus] = useState("");
  const [assignedStaffId, setAssignedStaffId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const selectedIssue = useMemo(
    () => allIssues.find((issue) => issue.id === selectedId),
    [allIssues, selectedId]
  );

  // Calculate high-level metrics
  const metrics = useMemo(() => {
    const total = allIssues.length;
    const newOrOpen = allIssues.filter(
      (i) => i.status === "Open" || i.status === "New"
    ).length;
    const acknowledged = allIssues.filter((i) => i.status === "Acknowledged").length;
    const inProgress = allIssues.filter((i) => i.status === "In Progress").length;
    const resolved = allIssues.filter((i) => i.status === "Resolved").length;
    const highPriority = allIssues.filter(
      (i) => String(i.priority).toLowerCase() === "high"
    ).length;

    return { total, newOrOpen, acknowledged, inProgress, resolved, highPriority };
  }, [allIssues]);

  // Filtered queue
  const filteredIssues = useMemo(() => {
    return allIssues.filter((issue) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (issue.title && issue.title.toLowerCase().includes(q)) ||
        (issue.location && issue.location.toLowerCase().includes(q)) ||
        (issue.description && issue.description.toLowerCase().includes(q)) ||
        (issue.category && issue.category.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Open / New" && (issue.status === "Open" || issue.status === "New")) ||
        issue.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" ||
        String(issue.priority).toLowerCase() === priorityFilter.toLowerCase();

      const matchesCategory =
        categoryFilter === "All" || issue.category === categoryFilter;

      return matchesQuery && matchesStatus && matchesPriority && matchesCategory;
    });
  }, [allIssues, query, statusFilter, priorityFilter, categoryFilter]);

  function openIssueModal(issue) {
    setSelectedId(issue.id);
    setSelectedNextStatus(issue.status);
    setAssignedStaffId(issue.assigned_to || "");
    setUpdateMessage("");
    setActionError("");
    setActionSuccess("");
  }

  async function handleQuickStatusChange(newStatus) {
    if (!selectedIssue) return;
    setActionLoading(true);
    setActionError("");
    setActionSuccess("");
    try {
      await updateIssueStatus(
        selectedIssue.id,
        newStatus,
        `Status set to ${newStatus} by facilities management.`
      );
      setSelectedNextStatus(newStatus);
      setActionSuccess(`Issue status successfully updated to ${newStatus}.`);
      setTimeout(() => setActionSuccess(""), 4000);
    } catch (err) {
      setActionError(err?.message || "Failed to update issue status.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handlePostUpdate(e) {
    e.preventDefault();
    if (!updateMessage.trim()) {
      setActionError("Please write an official update message.");
      return;
    }
    if (!selectedIssue) return;

    setActionLoading(true);
    setActionError("");
    setActionSuccess("");
    try {
      await addIssueUpdate(selectedIssue.id, {
        status: selectedNextStatus || selectedIssue.status,
        message: updateMessage.trim(),
      });
      setUpdateMessage("");
      setActionSuccess("Official progress update posted and broadcast to student.");
      setTimeout(() => setActionSuccess(""), 4000);
    } catch (err) {
      setActionError(err?.message || "Failed to post update.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleAssignChange(staffId) {
    setAssignedStaffId(staffId);
    if (!selectedIssue) return;
    try {
      await assignIssue(selectedIssue.id, staffId);
      setActionSuccess("Staff assignment updated.");
      setTimeout(() => setActionSuccess(""), 3000);
    } catch (err) {
      setActionError(err?.message || "Failed to assign issue.");
    }
  }

  return (
    <motion.div
      className="admin-layout"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <header className="page-header admin-header">
        <div className="header-info">
          <span className="eyebrow">
            {demoMode ? "CAMPUS OPERATIONS · DEMO MODE" : "CAMPUS OPERATIONS · LIVE DATABASE"}
          </span>
          <h1>Facilities & Admin Console</h1>
          <p>
            Monitor campus reports, assign staff work orders, and dispatch real-time progress updates to students.
          </p>
        </div>
        <div className="header-actions">
          <Button
            onClick={() => refreshAllIssues()}
            disabled={allIssuesLoading}
            className="secondary-btn-icon"
          >
            <RefreshCw size={14} className={allIssuesLoading ? "spin" : ""} />
            Refresh Queue
          </Button>
        </div>
      </header>

      {/* METRICS ROW */}
      <section className="admin-metrics-grid">
        <div className="admin-stat-card">
          <div className="stat-icon-bubble primary">
            <Layers size={18} />
          </div>
          <div>
            <strong>{metrics.total}</strong>
            <span>Total Reports</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon-bubble warning">
            <AlertCircle size={18} />
          </div>
          <div>
            <strong>{metrics.newOrOpen}</strong>
            <span>New / Open</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon-bubble info">
            <Clock3 size={18} />
          </div>
          <div>
            <strong>{metrics.acknowledged}</strong>
            <span>Acknowledged</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon-bubble progress">
            <Wrench size={18} />
          </div>
          <div>
            <strong>{metrics.inProgress}</strong>
            <span>In Progress</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon-bubble success">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <strong>{metrics.resolved}</strong>
            <span>Resolved</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="stat-icon-bubble danger">
            <AlertTriangle size={18} />
          </div>
          <div>
            <strong>{metrics.highPriority}</strong>
            <span>High Priority</span>
          </div>
        </div>
      </section>

      {/* FILTER AND SEARCH CONTROLS */}
      <Card className="admin-filter-card">
        <div className="admin-filter-bar">
          <div className="admin-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by title, location, reporter, or description..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="admin-filters-row">
            <div className="filter-group">
              <label>Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Open / New">Open / New</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Priority:</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Category:</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Facilities">Facilities</option>
                <option value="Utilities">Utilities</option>
                <option value="Safety">Safety</option>
                <option value="Academic">Academic</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* ISSUE QUEUE */}
      <Card className="admin-queue-card">
        <div className="admin-queue-header">
          <h2>Campus Issue Queue ({filteredIssues.length})</h2>
          <small>Click any report to view evidence, assign technicians, or update status.</small>
        </div>

        {allIssuesLoading ? (
          <div className="admin-loading-queue">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="issue-skeleton-card">
                <div className="skeleton-badge" />
                <div className="skeleton-title" />
                <div className="skeleton-row" />
              </div>
            ))}
          </div>
        ) : filteredIssues.length > 0 ? (
          <div className="admin-issue-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Issue Details</th>
                  <th>Location</th>
                  <th>Reported</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredIssues.map((issue) => (
                  <tr
                    key={issue.id}
                    onClick={() => openIssueModal(issue)}
                    className={selectedId === issue.id ? "active-row" : ""}
                  >
                    <td>
                      <Badge className={issueStatusClass(issue.status)}>
                        {issue.status}
                      </Badge>
                    </td>
                    <td>
                      <Badge className={priorityClass(issue.priority)}>
                        {issue.priority}
                      </Badge>
                    </td>
                    <td className="details-col">
                      <strong>{issue.title || `${issue.category} Report`}</strong>
                      <p>{issue.description}</p>
                    </td>
                    <td>
                      <span className="location-chip">
                        <MapPin size={13} /> {issue.location}
                      </span>
                    </td>
                    <td className="time-col">{issue.created || "Recent"}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-manage-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          openIssueModal(issue);
                        }}
                      >
                        Manage <ChevronRight size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="notes-empty-state admin-empty">
            <Filter size={24} />
            <p>No campus issues match your current filters.</p>
            <small>Try clearing or expanding search terms.</small>
          </div>
        )}
      </Card>

      {/* DETAIL AND ACTION MODAL */}
      {selectedIssue && (
        <div className="modal-overlay" onClick={() => setSelectedId(null)}>
          <motion.div
            className="modal-box admin-modal-box"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedId(null)}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="item-badges-row">
              <Badge className={issueStatusClass(selectedIssue.status)}>
                {selectedIssue.status}
              </Badge>
              <Badge className={priorityClass(selectedIssue.priority)}>
                {selectedIssue.priority} Priority
              </Badge>
              <Badge>{selectedIssue.category}</Badge>
            </div>

            <h2>{selectedIssue.title || `${selectedIssue.category} Report`}</h2>

            {actionSuccess && (
              <div className="auth-success-banner" role="status">
                <CheckCircle2 size={16} />
                <p>{actionSuccess}</p>
              </div>
            )}

            {actionError && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={16} />
                <p>{actionError}</p>
              </div>
            )}

            <div className="admin-modal-meta">
              <span>
                <MapPin size={14} /> {selectedIssue.location}
              </span>
              <span>
                <Clock3 size={14} /> Reported {selectedIssue.created || "Recently"}
              </span>
              {selectedIssue.reported_by && (
                <span>
                  <UserCheck size={14} /> Reporter ID: {String(selectedIssue.reported_by).slice(0, 8)}…
                </span>
              )}
            </div>

            <div className="admin-modal-body">
              <p className="issue-desc-text">{selectedIssue.description}</p>

              {/* PHOTO EVIDENCE */}
              {selectedIssue.image_url && (
                <div className="admin-photo-evidence">
                  <span className="eyebrow">PHOTO EVIDENCE</span>
                  <img
                    src={selectedIssue.image_url}
                    alt="Issue evidence"
                    className="event-modal-cover"
                  />
                </div>
              )}

              {/* QUICK STATUS TRANSITION BAR */}
              <div className="admin-action-section">
                <span className="eyebrow">QUICK STATUS TRANSITIONS</span>
                <div className="status-button-group">
                  <button
                    type="button"
                    className={`status-btn-chip open ${
                      selectedIssue.status === "Open" || selectedIssue.status === "New" ? "current" : ""
                    }`}
                    onClick={() => handleQuickStatusChange("Open")}
                    disabled={actionLoading}
                  >
                    Open / New
                  </button>
                  <button
                    type="button"
                    className={`status-btn-chip ack ${
                      selectedIssue.status === "Acknowledged" ? "current" : ""
                    }`}
                    onClick={() => handleQuickStatusChange("Acknowledged")}
                    disabled={actionLoading}
                  >
                    Acknowledge
                  </button>
                  <button
                    type="button"
                    className={`status-btn-chip progress ${
                      selectedIssue.status === "In Progress" ? "current" : ""
                    }`}
                    onClick={() => handleQuickStatusChange("In Progress")}
                    disabled={actionLoading}
                  >
                    Set In Progress
                  </button>
                  <button
                    type="button"
                    className={`status-btn-chip resolved ${
                      selectedIssue.status === "Resolved" ? "current" : ""
                    }`}
                    onClick={() => handleQuickStatusChange("Resolved")}
                    disabled={actionLoading}
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>

              {/* OPTIONAL STAFF ASSIGNMENT */}
              {staffMembers && staffMembers.length > 0 && (
                <div className="admin-action-section">
                  <span className="eyebrow">ASSIGN TO OPERATIONS SPECIALIST</span>
                  <select
                    className="staff-select"
                    value={assignedStaffId}
                    onChange={(e) => handleAssignChange(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {staffMembers.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.full_name} ({staff.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* POST OFFICIAL UPDATE LOG */}
              <form className="admin-update-form" onSubmit={handlePostUpdate}>
                <span className="eyebrow">POST OFFICIAL WORK ORDER UPDATE</span>
                <div className="form-group">
                  <textarea
                    rows={2}
                    placeholder="e.g. Technician dispatched with replacement ballast; testing scheduled for 2:00 PM."
                    value={updateMessage}
                    onChange={(e) => setUpdateMessage(e.target.value)}
                    disabled={actionLoading}
                  />
                </div>
                <div className="update-form-footer">
                  <select
                    value={selectedNextStatus}
                    onChange={(e) => setSelectedNextStatus(e.target.value)}
                    disabled={actionLoading}
                  >
                    <option value="Open">Keep Open</option>
                    <option value="Acknowledged">Acknowledged</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>

                  <Button type="submit" disabled={actionLoading || !updateMessage.trim()}>
                    <Send size={14} />
                    {actionLoading ? "Broadcasting…" : "Post Update"}
                  </Button>
                </div>
              </form>

              {/* TIMELINE UPDATE LOG */}
              <div className="issue-modal-timeline-section">
                <span className="eyebrow">PROGRESS TIMELINE HISTORY</span>
                <div className="timeline">
                  <span className="done">Reported</span>
                  <span className={selectedIssue.status !== "Open" ? "done" : ""}>
                    Acknowledged
                  </span>
                  <span
                    className={
                      selectedIssue.status === "In Progress" ||
                      selectedIssue.status === "Resolved"
                        ? "done"
                        : ""
                    }
                  >
                    In Progress
                  </span>
                  <span className={selectedIssue.status === "Resolved" ? "done" : ""}>
                    Resolved
                  </span>
                </div>

                {selectedIssue.updates && selectedIssue.updates.length > 0 ? (
                  <div className="issue-updates-history">
                    {selectedIssue.updates.map((update) => (
                      <div key={update.id} className="issue-update-entry">
                        <span
                          className={`status-dot ${String(update.status)
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        />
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
                ) : (
                  <p className="map-note">No updates logged yet.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

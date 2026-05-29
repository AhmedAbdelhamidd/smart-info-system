import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:3001/information";
const LOCAL_KEY = "sims_records";

const CATEGORIES = [
  "Academic Records",
  "Project Notes",
  "Technical Reports",
  "Maintenance Notes",
  "System Updates",
  "Task Management",
  "Important Notices",
  "General Information",
];

const PRIORITIES = ["Critical", "High", "Medium", "Low"];
const STATUSES = ["Active", "Pending", "Archived"];

const CATEGORY_ICONS = {
  "Academic Records": "🎓",
  "Project Notes": "📋",
  "Technical Reports": "📊",
  "Maintenance Notes": "🔧",
  "System Updates": "🔄",
  "Task Management": "✅",
  "Important Notices": "📢",
  "General Information": "📁",
};

const SAMPLE_RECORDS = [
  {
    id: 1,
    title: "Final Report Update",
    category: "Technical Reports",
    priority: "High",
    urgency: 82,
    description:
      "The final project report was updated with screenshots, testing results, and implementation details.",
    status: "Active",
    date: "2026-05-29",
  },
  {
    id: 2,
    title: "Project Progress Review",
    category: "Project Notes",
    priority: "Medium",
    urgency: 58,
    description:
      "Weekly progress review covering completed tasks, current issues, and next development steps.",
    status: "Active",
    date: "2026-05-28",
  },
  {
    id: 3,
    title: "Submission Deadline Notice",
    category: "Important Notices",
    priority: "Critical",
    urgency: 94,
    description:
      "Important reminder about final submission deadline and required project files.",
    status: "Pending",
    date: "2026-05-27",
  },
  {
    id: 4,
    title: "System Interface Update",
    category: "System Updates",
    priority: "High",
    urgency: 75,
    description:
      "The user interface was improved with a professional dashboard, filters, analytics, and responsive design.",
    status: "Active",
    date: "2026-05-26",
  },
];

const formatDate = (value) => {
  if (!value) return new Date().toISOString().split("T")[0];
  return new Date(value).toISOString().split("T")[0];
};

const normalizeRecord = (record) => ({
  id: record.id || Date.now(),
  title: record.title || "",
  category: record.category || "General Information",
  priority: record.priority || "Medium",
  urgency: Number(record.urgency_score ?? record.urgency ?? 50),
  description: record.description || "",
  status: record.status || "Active",
  date: formatDate(record.created_at || record.date),
});

function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <span className="toast-icon">
            {toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}
          </span>
          <span className="toast-msg">{toast.message}</span>
          <button className="toast-close" onClick={() => removeToast(toast.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={`stat-card stat-card--${accent}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

function UrgencyBar({ value }) {
  const color =
    value >= 80
      ? "var(--color-critical)"
      : value >= 60
      ? "var(--color-high)"
      : value >= 40
      ? "var(--color-medium)"
      : "var(--color-low)";

  return (
    <div className="urgency-bar-wrap">
      <div className="urgency-bar-track">
        <div
          className="urgency-bar-fill"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className="urgency-label" style={{ color }}>
        {value}%
      </span>
    </div>
  );
}

function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge--priority badge--${priority.toLowerCase()}`}>
      {priority}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`badge badge--status badge--status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function RecordForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      category: CATEGORIES[0],
      priority: "Medium",
      urgency: 50,
      description: "",
      status: "Active",
      date: new Date().toISOString().split("T")[0],
    }
  );

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <div className="record-form">
      <div className="form-row">
        <div className="form-group form-group--full">
          <label>Title</label>
          <input
            className="form-input"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Enter record title"
          />
        </div>
      </div>

      <div className="form-row form-row--2">
        <div className="form-group">
          <label>Category</label>
          <select
            className="form-input"
            value={form.category}
            onChange={(event) => update("category", event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Priority</label>
          <select
            className="form-input"
            value={form.priority}
            onChange={(event) => update("priority", event.target.value)}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row form-row--2">
        <div className="form-group">
          <label>Status</label>
          <select
            className="form-input"
            value={form.status}
            onChange={(event) => update("status", event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Date</label>
          <input
            className="form-input"
            type="date"
            value={form.date}
            onChange={(event) => update("date", event.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group form-group--full">
          <label>Urgency — {form.urgency}%</label>
          <input
            className="form-range"
            type="range"
            min={0}
            max={100}
            value={form.urgency}
            onChange={(event) => update("urgency", Number(event.target.value))}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group form-group--full">
          <label>Description</label>
          <textarea
            className="form-input form-textarea"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Describe the record..."
          />
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn btn--primary" onClick={handleSubmit}>
          {initial ? "Save Changes" : "Add Record"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [records, setRecords] = useState([]);
  const [activeNav, setActiveNav] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [filterPri, setFilterPri] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [deleteRecord, setDeleteRecord] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cloudMode, setCloudMode] = useState(false);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 3500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const saveLocal = (data) => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
  };

  const loadLocal = () => {
    const saved = localStorage.getItem(LOCAL_KEY);
    if (saved) return JSON.parse(saved);
    saveLocal(SAMPLE_RECORDS);
    return SAMPLE_RECORDS;
  };

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      const databaseRecords = response.data.map(normalizeRecord);

      if (databaseRecords.length > 0) {
        setRecords(databaseRecords);
        setCloudMode(false);
      } else {
        const localRecords = loadLocal();
        setRecords(localRecords);
        setCloudMode(true);
      }
    } catch {
      const localRecords = loadLocal();
      setRecords(localRecords);
      setCloudMode(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleAdd = async (form) => {
    const newRecord = {
      ...form,
      id: Date.now(),
      date: form.date || new Date().toISOString().split("T")[0],
    };

    if (cloudMode) {
      const updated = [newRecord, ...records];
      setRecords(updated);
      saveLocal(updated);
      setShowAdd(false);
      addToast("Record added successfully.");
      return;
    }

    try {
      await axios.post(API_URL, {
        title: form.title,
        description: form.description,
        category: form.category,
      });

      setShowAdd(false);
      addToast("Record added successfully.");
      fetchRecords();
    } catch {
      const updated = [newRecord, ...records];
      setRecords(updated);
      saveLocal(updated);
      setShowAdd(false);
      setCloudMode(true);
      addToast("Saved locally because database is offline.", "info");
    }
  };

  const handleEdit = async (form) => {
    const updatedRecord = { ...form, id: editRecord.id };

    if (cloudMode) {
      const updated = records.map((record) =>
        record.id === editRecord.id ? updatedRecord : record
      );
      setRecords(updated);
      saveLocal(updated);
      setEditRecord(null);
      addToast("Record updated successfully.");
      return;
    }

    try {
      await axios.put(`${API_URL}/${editRecord.id}`, {
        title: form.title,
        description: form.description,
        category: form.category,
      });

      setEditRecord(null);
      addToast("Record updated successfully.");
      fetchRecords();
    } catch {
      const updated = records.map((record) =>
        record.id === editRecord.id ? updatedRecord : record
      );
      setRecords(updated);
      saveLocal(updated);
      setEditRecord(null);
      setCloudMode(true);
      addToast("Updated locally because database is offline.", "info");
    }
  };

  const handleDelete = async () => {
    if (cloudMode) {
      const updated = records.filter((record) => record.id !== deleteRecord.id);
      setRecords(updated);
      saveLocal(updated);
      setDeleteRecord(null);
      addToast("Record deleted.", "error");
      return;
    }

    try {
      await axios.delete(`${API_URL}/${deleteRecord.id}`);
      setDeleteRecord(null);
      addToast("Record deleted.", "error");
      fetchRecords();
    } catch {
      const updated = records.filter((record) => record.id !== deleteRecord.id);
      setRecords(updated);
      saveLocal(updated);
      setDeleteRecord(null);
      setCloudMode(true);
      addToast("Deleted locally because database is offline.", "info");
    }
  };

  const filtered = useMemo(() => {
    return records.filter((record) => {
      const query = search.toLowerCase();

      const matchSearch =
        !query ||
        record.title.toLowerCase().includes(query) ||
        record.description.toLowerCase().includes(query) ||
        record.category.toLowerCase().includes(query);

      const matchCat = filterCat === "All" || record.category === filterCat;
      const matchPri = filterPri === "All" || record.priority === filterPri;
      const matchStatus = filterStatus === "All" || record.status === filterStatus;

      return matchSearch && matchCat && matchPri && matchStatus;
    });
  }, [records, search, filterCat, filterPri, filterStatus]);

  const stats = useMemo(() => {
    const total = records.length;
    const active = records.filter((record) => record.status === "Active").length;
    const pending = records.filter((record) => record.status === "Pending").length;
    const critical = records.filter((record) => record.priority === "Critical").length;
    const avgUrgency = total
      ? Math.round(records.reduce((sum, record) => sum + record.urgency, 0) / total)
      : 0;

    return { total, active, pending, critical, avgUrgency };
  }, [records]);

  const catBreakdown = useMemo(() => {
    return CATEGORIES.map((category) => ({
      name: category,
      count: records.filter((record) => record.category === category).length,
    })).sort((a, b) => b.count - a.count);
  }, [records]);

  const recent = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  }, [records]);

  const priorityBreakdown = useMemo(() => {
    return PRIORITIES.map((priority) => {
      const count = records.filter((record) => record.priority === priority).length;
      return {
        name: priority,
        count,
        pct: records.length ? Math.round((count / records.length) * 100) : 0,
      };
    });
  }, [records]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "records", label: "Records", icon: "☰" },
    { id: "analytics", label: "Analytics", icon: "◈" },
  ];

  return (
    <div className="app">
      <Toast toasts={toasts} removeToast={removeToast} />

      <aside className={`sidebar ${sidebarOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">S</div>
          <div className="brand-text">
            <span className="brand-name">SIMS</span>
            <span className="brand-sub">Information System</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeNav === item.id ? "nav-item--active" : ""}`}
              onClick={() => {
                setActiveNav(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.id === "records" && records.length > 0 && (
                <span className="nav-badge">{records.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-inner">
            <div className="avatar">AD</div>
            <div className="sidebar-user">
              <span className="user-name">Ahmed Abdelhamid</span>
              <span className="user-role">Project Developer</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen((value) => !value)}>
            <span />
            <span />
            <span />
          </button>

          <div>
            <div className="topbar-title">
              {activeNav === "dashboard" && "Dashboard Overview"}
              {activeNav === "records" && "Records Management"}
              {activeNav === "analytics" && "Analytics"}
            </div>
            <div className="page-desc">
              Smart Information Management System • Developed by Ahmed Abdelhamid
            </div>
          </div>

          <div className="topbar-actions">
            <button className="btn btn--primary btn--sm" onClick={() => setShowAdd(true)}>
              + New Record
            </button>
          </div>
        </header>

        <main className="content">
          {activeNav === "dashboard" && (
            <div className="page">
              <div className="page-header">
                <div>
                  <h1 className="page-title">Overview</h1>
                  <p className="page-desc">
                    A professional dashboard for organizing records, priorities,
                    statuses, and project information.
                  </p>
                </div>
              </div>

              <div className="stats-grid">
                <StatCard label="Total Records" value={stats.total} sub="All categories" accent="blue" />
                <StatCard label="Active" value={stats.active} sub="Currently in progress" accent="green" />
                <StatCard label="Pending" value={stats.pending} sub="Awaiting action" accent="amber" />
                <StatCard label="Critical Priority" value={stats.critical} sub="Requires attention" accent="red" />
                <StatCard label="Avg. Urgency" value={`${stats.avgUrgency}%`} sub="Across all records" accent="purple" />
              </div>

              <div className="dash-grid">
                <div className="dash-card">
                  <div className="dash-card-header">
                    <h3>Recent Records</h3>
                    <button className="link-btn" onClick={() => setActiveNav("records")}>
                      View all →
                    </button>
                  </div>

                  {loading ? (
                    <div className="empty-state">Loading records...</div>
                  ) : recent.length === 0 ? (
                    <div className="empty-state">No records yet.</div>
                  ) : (
                    <div className="recent-list">
                      {recent.map((record) => (
                        <div
                          key={record.id}
                          className="recent-item"
                          onClick={() => setViewRecord(record)}
                        >
                          <div className="recent-icon">{CATEGORY_ICONS[record.category] || "📁"}</div>
                          <div className="recent-info">
                            <div className="recent-title">{record.title}</div>
                            <div className="recent-meta">
                              {record.category} · {record.date}
                            </div>
                          </div>
                          <PriorityBadge priority={record.priority} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="dash-card">
                  <div className="dash-card-header">
                    <h3>Category Breakdown</h3>
                  </div>

                  <div className="cat-list">
                    {catBreakdown.map((category) => (
                      <div key={category.name} className="cat-row">
                        <div className="cat-row-left">
                          <span className="cat-icon">{CATEGORY_ICONS[category.name] || "📁"}</span>
                          <span className="cat-name">{category.name}</span>
                        </div>

                        <div className="cat-row-right">
                          <div className="cat-bar-track">
                            <div
                              className="cat-bar-fill"
                              style={{
                                width: records.length
                                  ? `${(category.count / records.length) * 100}%`
                                  : "0%",
                              }}
                            />
                          </div>
                          <span className="cat-count">{category.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeNav === "records" && (
            <div className="page">
              <div className="page-header">
                <div>
                  <h1 className="page-title">Records</h1>
                  <p className="page-desc">
                    {filtered.length} of {records.length} records shown
                  </p>
                </div>
                <button className="btn btn--primary" onClick={() => setShowAdd(true)}>
                  + New Record
                </button>
              </div>

              <div className="filter-bar">
                <div className="search-wrap">
                  <span className="search-icon">⌕</span>
                  <input
                    className="search-input"
                    placeholder="Search records..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  {search && (
                    <button className="search-clear" onClick={() => setSearch("")}>
                      ×
                    </button>
                  )}
                </div>

                <select className="filter-select" value={filterCat} onChange={(event) => setFilterCat(event.target.value)}>
                  <option value="All">All Categories</option>
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>

                <select className="filter-select" value={filterPri} onChange={(event) => setFilterPri(event.target.value)}>
                  <option value="All">All Priorities</option>
                  {PRIORITIES.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </select>

                <select className="filter-select" value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
                  <option value="All">All Statuses</option>
                  {STATUSES.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>

              {loading ? (
                <div className="empty-state-full">
                  <div className="empty-title">Loading records...</div>
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty-state-full">
                  <div className="empty-icon">🗂</div>
                  <div className="empty-title">No records found</div>
                  <div className="empty-desc">
                    Try adjusting your search or filters, or add a new record.
                  </div>
                  <button className="btn btn--primary" onClick={() => setShowAdd(true)}>
                    + Add Record
                  </button>
                </div>
              ) : (
                <div className="records-grid">
                  {filtered.map((record) => (
                    <div key={record.id} className="record-card">
                      <div className="record-card-top">
                        <div className="record-cat-icon">
                          {CATEGORY_ICONS[record.category] || "📁"}
                        </div>
                        <div className="record-badges">
                          <PriorityBadge priority={record.priority} />
                          <StatusBadge status={record.status} />
                        </div>
                      </div>

                      <div className="record-card-body" onClick={() => setViewRecord(record)}>
                        <h4 className="record-title">{record.title}</h4>
                        <div className="record-category">{record.category}</div>
                        <p className="record-desc">{record.description}</p>
                      </div>

                      <div className="record-card-footer">
                        <div className="record-urgency">
                          <span className="urgency-key">Urgency</span>
                          <UrgencyBar value={record.urgency} />
                        </div>

                        <div className="record-meta">
                          <span className="record-date">{record.date}</span>
                          <div className="record-actions">
                            <button className="icon-btn icon-btn--edit" onClick={() => setEditRecord(record)} title="Edit">
                              ✎
                            </button>
                            <button className="icon-btn icon-btn--delete" onClick={() => setDeleteRecord(record)} title="Delete">
                              ⊘
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeNav === "analytics" && (
            <div className="page">
              <div className="page-header">
                <div>
                  <h1 className="page-title">Analytics</h1>
                  <p className="page-desc">Distribution and breakdown of all records.</p>
                </div>
              </div>

              <div className="analytics-grid">
                <div className="dash-card">
                  <div className="dash-card-header">
                    <h3>Priority Distribution</h3>
                  </div>

                  <div className="priority-analytics">
                    {priorityBreakdown.map((priority) => (
                      <div key={priority.name} className="pri-row">
                        <div className="pri-row-label">
                          <span className={`pri-dot pri-dot--${priority.name.toLowerCase()}`} />
                          <span>{priority.name}</span>
                        </div>
                        <div className="pri-bar-track">
                          <div
                            className={`pri-bar-fill pri-bar-fill--${priority.name.toLowerCase()}`}
                            style={{ width: `${priority.pct}%` }}
                          />
                        </div>
                        <span className="pri-count">
                          {priority.count} <span className="pri-pct">({priority.pct}%)</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-header">
                    <h3>Status Overview</h3>
                  </div>

                  <div className="status-overview">
                    {STATUSES.map((status) => {
                      const count = records.filter((record) => record.status === status).length;
                      const pct = records.length ? Math.round((count / records.length) * 100) : 0;

                      return (
                        <div
                          key={status}
                          className={`status-overview-item status-overview-item--${status.toLowerCase()}`}
                        >
                          <div className="status-overview-value">{count}</div>
                          <div className="status-overview-label">{status}</div>
                          <div className="status-overview-pct">{pct}%</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="dash-card dash-card--full">
                  <div className="dash-card-header">
                    <h3>Category Records Count</h3>
                  </div>

                  <div className="category-analytics">
                    {catBreakdown.map((category) => {
                      const pct = records.length
                        ? Math.round((category.count / records.length) * 100)
                        : 0;

                      return (
                        <div key={category.name} className="cat-analytics-row">
                          <div className="cat-analytics-label">
                            <span>{CATEGORY_ICONS[category.name] || "📁"}</span>
                            <span>{category.name}</span>
                          </div>

                          <div className="cat-analytics-bar-track">
                            <div
                              className="cat-analytics-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <div className="cat-analytics-count">{category.count}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="dash-card">
                  <div className="dash-card-header">
                    <h3>Top Urgency Records</h3>
                  </div>

                  <div className="urgency-list">
                    {[...records]
                      .sort((a, b) => b.urgency - a.urgency)
                      .slice(0, 6)
                      .map((record) => (
                        <div key={record.id} className="urgency-list-item">
                          <div className="urgency-list-title">{record.title}</div>
                          <UrgencyBar value={record.urgency} />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="footer">
          <strong>Smart Information Management System</strong>
          <span>Developed by Ahmed Abdelhamid • 2026</span>
        </footer>
      </div>

      {showAdd && (
        <Modal title="Add New Record" onClose={() => setShowAdd(false)}>
          <RecordForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
        </Modal>
      )}

      {editRecord && (
        <Modal title="Edit Record" onClose={() => setEditRecord(null)}>
          <RecordForm
            initial={editRecord}
            onSave={handleEdit}
            onCancel={() => setEditRecord(null)}
          />
        </Modal>
      )}

      {deleteRecord && (
        <Modal title="Delete Record" onClose={() => setDeleteRecord(null)}>
          <div className="confirm-modal">
            <div className="confirm-icon">⚠</div>
            <p className="confirm-text">
              Are you sure you want to delete{" "}
              <strong>"{deleteRecord.title}"</strong>? This action cannot be undone.
            </p>
            <div className="form-actions">
              <button className="btn btn--ghost" onClick={() => setDeleteRecord(null)}>
                Cancel
              </button>
              <button className="btn btn--danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}

      {viewRecord && (
        <Modal title="Record Details" onClose={() => setViewRecord(null)}>
          <div className="view-record">
            <div className="view-record-header">
              <div className="view-record-icon">
                {CATEGORY_ICONS[viewRecord.category] || "📁"}
              </div>
              <div>
                <h2 className="view-record-title">{viewRecord.title}</h2>
                <div className="view-record-cat">{viewRecord.category}</div>
              </div>
            </div>

            <div className="view-record-badges">
              <PriorityBadge priority={viewRecord.priority} />
              <StatusBadge status={viewRecord.status} />
            </div>

            <div className="view-record-urgency">
              <span>Urgency</span>
              <UrgencyBar value={viewRecord.urgency} />
            </div>

            <p className="view-record-desc">{viewRecord.description}</p>
            <div className="view-record-date">Date: {viewRecord.date}</div>

            <div className="form-actions">
              <button className="btn btn--ghost" onClick={() => setViewRecord(null)}>
                Close
              </button>
              <button
                className="btn btn--primary"
                onClick={() => {
                  setEditRecord(viewRecord);
                  setViewRecord(null);
                }}
              >
                Edit
              </button>
            </div>
          </div>
        </Modal>
      )}

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}
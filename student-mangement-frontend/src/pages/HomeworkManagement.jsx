
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  BookOpen,
  ClipboardList,
  CalendarDays,
  CheckCircle,
} from "lucide-react";
import "../styles/homework-management.css";

const API = "http://localhost:8080/api";

const emptyForm = {
  title: "",
  description: "",
  assignedDate: "",
  dueDate: "",
  classId: "",
  sectionId: "",
  subjectId: "",
};

function HomeworkManagement() {
  const [homeworkList, setHomeworkList] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");

    try {
      const [homeworkRes, classRes] = await Promise.all([
        axios.get(`${API}/homework`, authConfig),
        axios.get(`${API}/classes/active`, authConfig),
      ]);

      setHomeworkList(
        Array.isArray(homeworkRes.data) ? homeworkRes.data : []
      );

      setClasses(
        Array.isArray(classRes.data) ? classRes.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load homework data."));
    } finally {
      setLoading(false);
    }
  };

  const getErrorMessage = (err, fallback) => {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      fallback
    );
  };

  const getClassName = (item) =>
    item?.schoolClass?.className || "-";

  const getSectionName = (item) =>
    item?.classSection?.sectionName || "-";

  const getSubjectName = (item) =>
    item?.subject?.subjectName || "-";

  const getTeacherName = (item) => {
    const teacher = item?.teacher;

    if (!teacher) return "Admin";

    return `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim();
  };

  const filteredHomework = useMemo(() => {
    return homeworkList.filter((item) => {
      const searchText = [
        item.title,
        item.description,
        getClassName(item),
        getSectionName(item),
        getSubjectName(item),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [homeworkList, search, statusFilter]);

  const activeCount = homeworkList.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const inactiveCount = homeworkList.filter(
    (item) => item.status === "INACTIVE"
  ).length;

  const today = new Date().toISOString().split("T")[0];

  const pendingCount = homeworkList.filter(
    (item) =>
      item.status === "ACTIVE" &&
      item.dueDate &&
      item.dueDate >= today
  ).length;

  const loadClassOptions = async (classId) => {
    if (!classId) {
      setSections([]);
      setSubjects([]);
      return;
    }

    try {
      const [sectionRes, subjectRes] = await Promise.all([
        axios.get(`${API}/sections/class/${classId}`, authConfig),
        axios.get(`${API}/subjects/class/${classId}`, authConfig),
      ]);

      const sectionData = Array.isArray(sectionRes.data)
        ? sectionRes.data
        : [];

      const subjectData = Array.isArray(subjectRes.data)
        ? subjectRes.data
        : [];

      setSections(
        sectionData.filter(
          (item) => item.status === "ACTIVE"
        )
      );

      setSubjects(
        subjectData.filter(
          (item) => item.status === "ACTIVE"
        )
      );
    } catch (err) {
      setSections([]);
      setSubjects([]);
      setError(
        getErrorMessage(
          err,
          "Unable to load sections and subjects for this class."
        )
      );
    }
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSections([]);
    setSubjects([]);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = async (item) => {
    setError("");
    setSuccess("");

    const classId = item.schoolClass?.classId;

    setEditingId(item.homeworkId);

    setForm({
      title: item.title || "",
      description: item.description || "",
      assignedDate: item.assignedDate || "",
      dueDate: item.dueDate || "",
      classId: classId || "",
      sectionId: item.classSection?.sectionId || "",
      subjectId: item.subject?.subjectId || "",
    });

    setShowForm(true);

    if (classId) {
      await loadClassOptions(classId);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setSections([]);
    setSubjects([]);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClassChange = async (e) => {
    const classId = e.target.value;

    setForm((prev) => ({
      ...prev,
      classId,
      sectionId: "",
      subjectId: "",
    }));

    setSections([]);
    setSubjects([]);

    if (classId) {
      await loadClassOptions(classId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.assignedDate ||
      !form.dueDate ||
      !form.classId ||
      !form.sectionId ||
      !form.subjectId
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.dueDate < form.assignedDate) {
      setError("Due date cannot be before assigned date.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      assignedDate: form.assignedDate,
      dueDate: form.dueDate,
      classId: Number(form.classId),
      sectionId: Number(form.sectionId),
      subjectId: Number(form.subjectId),
    };

    setSaving(true);

    try {
      if (editingId) {
        await axios.put(
          `${API}/homework/${editingId}`,
          payload,
          authConfig
        );
      } else {
        await axios.post(
          `${API}/homework`,
          payload,
          authConfig
        );
      }

      closeForm();
      await loadInitialData();

      setSuccess(
        editingId
          ? "Homework updated successfully."
          : "Homework added successfully."
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save homework. Please check the entered details."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this homework?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(`${API}/homework/${id}`, authConfig);
      await loadInitialData();
      setSuccess("Homework deactivated successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to deactivate homework.")
      );
    }
  };

  return (
    <div className="homework-page">
      <div className="homework-header">
        <div>
          <h2>Homework Management</h2>
          <p>Create and manage homework assignments for students</p>
        </div>

        <button
          className="homework-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Homework
        </button>
      </div>

      {error && !showForm && (
        <div className="homework-alert error-alert">
          {error}
        </div>
      )}

      {success && (
        <div className="homework-alert success-alert">
          {success}
        </div>
      )}

      <div className="homework-stats">
        <div className="homework-stat-card">
          <div className="homework-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total Homework</span>
            <h3>{homeworkList.length}</h3>
          </div>
        </div>

        <div className="homework-stat-card">
          <div className="homework-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Active Homework</span>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="homework-stat-card">
          <div className="homework-stat-icon orange">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Pending Due Date</span>
            <h3>{pendingCount}</h3>
          </div>
        </div>

        <div className="homework-stat-card">
          <div className="homework-stat-icon purple">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Inactive Homework</span>
            <h3>{inactiveCount}</h3>
          </div>
        </div>
      </div>

      <div className="homework-toolbar">
        <div className="homework-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search title, class, section or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <button
          className="homework-refresh-btn"
          onClick={loadInitialData}
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="homework-table-card">
        <div className="homework-table-heading">
          <h3>Homework List</h3>
          <span>{filteredHomework.length} records</span>
        </div>

        {loading ? (
          <div className="homework-empty">Loading homework...</div>
        ) : (
          <div className="homework-table-wrapper">
            <table className="homework-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Subject</th>
                  <th>Assigned Date</th>
                  <th>Due Date</th>
                  <th>Teacher</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredHomework.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="homework-empty">
                      No homework records found.
                    </td>
                  </tr>
                ) : (
                  filteredHomework.map((item, index) => (
                    <tr key={item.homeworkId}>
                      <td>{index + 1}</td>

                      <td>
                        <strong>{item.title}</strong>
                        <small>
                          {item.description || "No description"}
                        </small>
                      </td>

                      <td>{getClassName(item)}</td>
                      <td>{getSectionName(item)}</td>
                      <td>{getSubjectName(item)}</td>
                      <td>{item.assignedDate || "-"}</td>
                      <td>{item.dueDate || "-"}</td>
                      <td>{getTeacherName(item)}</td>

                      <td>
                        <span
                          className={`homework-status ${
                            item.status === "ACTIVE"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>
                        <div className="homework-actions">
                          <button
                            className="edit-action"
                            title="Edit"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          {item.status === "ACTIVE" && (
                            <button
                              className="delete-action"
                              title="Deactivate"
                              onClick={() =>
                                handleDeactivate(item.homeworkId)
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="homework-modal-overlay">
          <div className="homework-modal">
            <div className="homework-modal-header">
              <div>
                <h3>
                  {editingId ? "Update Homework" : "Add Homework"}
                </h3>
                <p>Enter homework assignment details</p>
              </div>

              <button
                className="homework-close-btn"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="homework-alert error-alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="homework-form-grid">
                <div className="homework-form-group full-width">
                  <label>Homework Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter homework title"
                    maxLength="255"
                    required
                  />
                </div>

                <div className="homework-form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter homework description"
                    maxLength="2000"
                    rows="3"
                  />
                </div>

                <div className="homework-form-group">
                  <label>Class *</label>
                  <select
                    name="classId"
                    value={form.classId}
                    onChange={handleClassChange}
                    required
                  >
                    <option value="">Select Class</option>
                    {classes.map((item) => (
                      <option
                        key={item.classId}
                        value={item.classId}
                      >
                        {item.className}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="homework-form-group">
                  <label>Section *</label>
                  <select
                    name="sectionId"
                    value={form.sectionId}
                    onChange={handleChange}
                    disabled={!form.classId}
                    required
                  >
                    <option value="">Select Section</option>
                    {sections.map((item) => (
                      <option
                        key={item.sectionId}
                        value={item.sectionId}
                      >
                        {item.sectionName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="homework-form-group full-width">
                  <label>Subject *</label>
                  <select
                    name="subjectId"
                    value={form.subjectId}
                    onChange={handleChange}
                    disabled={!form.classId}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((item) => (
                      <option
                        key={item.subjectId}
                        value={item.subjectId}
                      >
                        {item.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="homework-form-group">
                  <label>Assigned Date *</label>
                  <input
                    type="date"
                    name="assignedDate"
                    value={form.assignedDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="homework-form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={form.dueDate}
                    min={form.assignedDate || undefined}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="homework-form-actions">
                <button
                  type="button"
                  className="homework-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="homework-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Homework"
                    : "Save Homework"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomeworkManagement;

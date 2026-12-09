
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  X,
  BookOpen,
  UserCheck,
  UserX,
} from "lucide-react";
import "../styles/class-management.css";

const API_URL = "http://localhost:8080/api/classes";

const emptyForm = {
  className: "",
  description: "",
};

function ClassManagement() {
  const [classes, setClasses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  });

  const loadClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        headers: getHeaders(),
      });

      setClasses(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Class loading error:", err);
      setError(
        err.response?.data?.message || "Unable to load classes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (schoolClass) => {
    setEditingId(schoolClass.classId);

    setForm({
      className: schoolClass.className || "",
      description: schoolClass.description || "",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        className: form.className.trim(),
        description: form.description.trim(),
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Class updated successfully.");
      } else {
        await axios.post(
          API_URL,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Class added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadClasses();
    } catch (err) {
      console.error("Class save error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save class. Please check the details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (schoolClass) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${schoolClass.className}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/${schoolClass.classId}`,
        { headers: getHeaders() }
      );

      setMessage("Class deactivated successfully.");
      await loadClasses();
    } catch (err) {
      console.error("Class delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to deactivate class."
      );
    }
  };

  const handleStatus = async (schoolClass) => {
    const active = schoolClass.status === "ACTIVE";

    try {
      setError("");
      setMessage("");

      await axios.patch(
        `${API_URL}/${schoolClass.classId}/status`,
        null,
        {
          params: { active: !active },
          headers: getHeaders(),
        }
      );

      setMessage(
        active
          ? "Class deactivated successfully."
          : "Class activated successfully."
      );

      await loadClasses();
    } catch (err) {
      console.error("Class status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update class status."
      );
    }
  };

  const filteredClasses = classes.filter((schoolClass) => {
    const value = search.toLowerCase();

    return (
      (schoolClass.className || "").toLowerCase().includes(value) ||
      (schoolClass.description || "").toLowerCase().includes(value) ||
      String(schoolClass.classId).includes(value)
    );
  });

  const activeCount = classes.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const inactiveCount = classes.length - activeCount;

  return (
    <div className="class-page">

      <div className="class-header">
        <div>
          <h2>Class Management</h2>
          <p>Manage school classes and their details</p>
        </div>

        <button className="class-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Class
        </button>
      </div>

      {message && (
        <div className="class-alert success">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="class-alert error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="class-stats">

        <div className="class-stat-card">
          <div className="class-stat-icon total">
            <BookOpen size={23} />
          </div>
          <div>
            <p>Total Classes</p>
            <h3>{classes.length}</h3>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon active">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Classes</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon inactive">
            <UserX size={23} />
          </div>
          <div>
            <p>Inactive Classes</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      <div className="class-toolbar">
        <div className="class-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search class name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="class-refresh-btn"
          onClick={loadClasses}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="class-table-container">
        <table className="class-table">
          <thead>
            <tr>
              <th>Class ID</th>
              <th>Class Name</th>
              <th>Description</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="class-empty">
                  Loading classes...
                </td>
              </tr>
            ) : filteredClasses.length === 0 ? (
              <tr>
                <td colSpan="5" className="class-empty">
                  No classes found.
                </td>
              </tr>
            ) : (
              filteredClasses.map((schoolClass) => {
                const active = schoolClass.status === "ACTIVE";

                return (
                  <tr key={schoolClass.classId}>
                    <td>#{schoolClass.classId}</td>

                    <td className="class-name">
                      {schoolClass.className}
                    </td>

                    <td>
                      {schoolClass.description || "-"}
                    </td>

                    <td>
                      <span
                        className={`class-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {schoolClass.status}
                      </span>
                    </td>

                    <td>
                      <div className="class-actions">
                        <button
                          className="class-edit-action"
                          title="Edit"
                          onClick={() => openEditForm(schoolClass)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="class-status-action"
                          title={active ? "Deactivate" : "Activate"}
                          onClick={() => handleStatus(schoolClass)}
                        >
                          {active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>

                        <button
                          className="class-delete-action"
                          title="Deactivate class"
                          onClick={() => handleDelete(schoolClass)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="class-modal-overlay">
          <div className="class-modal">

            <div className="class-modal-header">
              <div>
                <h3>
                  {editingId ? "Edit Class" : "Add New Class"}
                </h3>
                <p>Enter class information</p>
              </div>

              <button
                className="class-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="class-form-group">
                <label>Class Name *</label>
                <input
                  type="text"
                  name="className"
                  value={form.className}
                  onChange={handleChange}
                  placeholder="Example: Class 10"
                  maxLength="50"
                  required
                />
              </div>

              <div className="class-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter class description"
                  maxLength="255"
                  rows="4"
                />
              </div>

              <div className="class-form-buttons">
                <button
                  type="button"
                  className="class-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="class-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Class"
                    : "Save Class"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default ClassManagement;

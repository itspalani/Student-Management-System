
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  X,
  Layers,
  UserCheck,
  UserX,
  Eye,
} from "lucide-react";
import "../styles/section-management.css";

const SECTION_API = "http://localhost:8080/api/sections";
const CLASS_API = "http://localhost:8080/api/classes";
const TEACHER_API = "http://localhost:8080/api/teachers";

const emptyForm = {
  sectionName: "",
  classId: "",
  teacherId: "",
};

function SectionManagement() {
  const [sections, setSections] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);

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

  // Handle different possible response shapes
  const getClassId = (section) =>
    section.schoolClass?.classId ??
    section.classId ??
    "";

  const getClassName = (section) =>
    section.schoolClass?.className ??
    section.className ??
    "-";

  const getTeacherId = (section) =>
    section.classTeacher?.teacherId ??
    section.teacherId ??
    "";

  const getTeacherName = (section) => {
    const teacher = section.classTeacher;

    if (!teacher) return "-";

    return `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || "-";
  };

  const loadSections = async () => {
    try {
      const response = await axios.get(SECTION_API, {
        headers: getHeaders(),
      });

      setSections(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error("Section loading error:", err);
      throw err;
    }
  };

  const loadDropdownData = async () => {
    const [classResponse, teacherResponse] = await Promise.all([
      axios.get(`${CLASS_API}/active`, {
        headers: getHeaders(),
      }),
      axios.get(TEACHER_API, {
        headers: getHeaders(),
      }),
    ]);

    setClasses(
      Array.isArray(classResponse.data)
        ? classResponse.data.filter(
            (item) => item.status === "ACTIVE"
          )
        : []
    );

    setTeachers(
      Array.isArray(teacherResponse.data)
        ? teacherResponse.data.filter(
            (item) => item.employmentStatus === "ACTIVE"
          )
        : []
    );
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        loadSections(),
        loadDropdownData(),
      ]);
    } catch (err) {
      console.error("Section data loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load section information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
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

  const openEditForm = (section) => {
    setEditingId(section.sectionId);

    setForm({
      sectionName: section.sectionName || "",
      classId: String(getClassId(section)),
      teacherId: String(getTeacherId(section)),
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

      if (!form.classId) {
        setError("Please select a class.");
        return;
      }

      const payload = {
        sectionName: form.sectionName.trim(),
        classId: Number(form.classId),
        teacherId: form.teacherId
          ? Number(form.teacherId)
          : null,
      };

      if (editingId) {
        await axios.put(
          `${SECTION_API}/${editingId}`,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Section updated successfully.");
      } else {
        await axios.post(
          SECTION_API,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Section created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadSections();
    } catch (err) {
      console.error("Section save error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save section."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (section) => {
    const active = section.status === "ACTIVE";

    try {
      setError("");
      setMessage("");

      await axios.patch(
        `${SECTION_API}/${section.sectionId}/status`,
        null,
        {
          params: { active: !active },
          headers: getHeaders(),
        }
      );

      setMessage(
        active
          ? "Section deactivated successfully."
          : "Section activated successfully."
      );

      await loadSections();
    } catch (err) {
      console.error("Section status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update section status."
      );
    }
  };

  const handleDelete = async (section) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${section.sectionName}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(
        `${SECTION_API}/${section.sectionId}`,
        { headers: getHeaders() }
      );

      setMessage("Section deactivated successfully.");
      await loadSections();
    } catch (err) {
      console.error("Section delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete section."
      );
    }
  };

  const filteredSections = sections.filter((section) => {
    const value = search.toLowerCase();

    return (
      (section.sectionName || "").toLowerCase().includes(value) ||
      getClassName(section).toLowerCase().includes(value) ||
      getTeacherName(section).toLowerCase().includes(value) ||
      String(section.sectionId).includes(value)
    );
  });

  const activeCount = sections.filter(
    (section) => section.status === "ACTIVE"
  ).length;

  const inactiveCount = sections.length - activeCount;

  return (
    <div className="section-page">

      <div className="section-header">
        <div>
          <h2>Section Management</h2>
          <p>Manage class sections and assign class teachers</p>
        </div>

        <button
          className="section-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Section
        </button>
      </div>

      {message && (
        <div className="section-alert success">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="section-alert error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="section-stats">

        <div className="section-stat-card">
          <div className="section-stat-icon total">
            <Layers size={23} />
          </div>
          <div>
            <p>Total Sections</p>
            <h3>{sections.length}</h3>
          </div>
        </div>

        <div className="section-stat-card">
          <div className="section-stat-icon active">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Sections</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="section-stat-card">
          <div className="section-stat-icon inactive">
            <UserX size={23} />
          </div>
          <div>
            <p>Inactive Sections</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      <div className="section-toolbar">
        <div className="section-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search section, class or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="section-refresh-btn"
          onClick={loadAllData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="section-table-container">
        <table className="section-table">
          <thead>
            <tr>
              <th>Section ID</th>
              <th>Section Name</th>
              <th>Class</th>
              <th>Class Teacher</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="section-empty">
                  Loading sections...
                </td>
              </tr>
            ) : filteredSections.length === 0 ? (
              <tr>
                <td colSpan="6" className="section-empty">
                  No sections found.
                </td>
              </tr>
            ) : (
              filteredSections.map((section) => {
                const active = section.status === "ACTIVE";

                return (
                  <tr key={section.sectionId}>
                    <td>#{section.sectionId}</td>

                    <td className="section-name">
                      {section.sectionName}
                    </td>

                    <td>{getClassName(section)}</td>

                    <td>{getTeacherName(section)}</td>

                    <td>
                      <span
                        className={`section-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {section.status}
                      </span>
                    </td>

                    <td>
                      <div className="section-actions">

                        <button
                          className="section-view-action"
                          title="View"
                          onClick={() => setSelectedSection(section)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="section-edit-action"
                          title="Edit"
                          onClick={() => openEditForm(section)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="section-status-action"
                          title={active ? "Deactivate" : "Activate"}
                          onClick={() => handleStatus(section)}
                        >
                          {active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>

                        <button
                          className="section-delete-action"
                          title="Deactivate section"
                          onClick={() => handleDelete(section)}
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
        <div className="section-modal-overlay">
          <div className="section-modal">

            <div className="section-modal-header">
              <div>
                <h3>
                  {editingId ? "Edit Section" : "Add New Section"}
                </h3>
                <p>Enter section information below</p>
              </div>

              <button
                className="section-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="section-form-group">
                <label>Section Name *</label>
                <input
                  type="text"
                  name="sectionName"
                  value={form.sectionName}
                  onChange={handleChange}
                  placeholder="Example: A"
                  maxLength="30"
                  required
                />
              </div>

              <div className="section-form-group">
                <label>Select Class *</label>
                <select
                  name="classId"
                  value={form.classId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Class</option>

                  {classes.map((schoolClass) => (
                    <option
                      key={schoolClass.classId}
                      value={schoolClass.classId}
                    >
                      {schoolClass.className}
                    </option>
                  ))}
                </select>

                {classes.length === 0 && (
                  <small>
                    No active classes found. Add an active class first.
                  </small>
                )}
              </div>

              <div className="section-form-group">
                <label>Class Teacher (Optional)</label>
                <select
                  name="teacherId"
                  value={form.teacherId}
                  onChange={handleChange}
                >
                  <option value="">Select Teacher</option>

                  {teachers.map((teacher) => (
                    <option
                      key={teacher.teacherId}
                      value={teacher.teacherId}
                    >
                      {teacher.firstName} {teacher.lastName || ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="section-form-buttons">
                <button
                  type="button"
                  className="section-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="section-save-btn"
                  disabled={saving || classes.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Section"
                    : "Save Section"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {selectedSection && (
        <div className="section-modal-overlay">
          <div className="section-view-modal">

            <div className="section-modal-header">
              <div>
                <h3>Section Details</h3>
                <p>Section ID: #{selectedSection.sectionId}</p>
              </div>

              <button
                className="section-close-btn"
                onClick={() => setSelectedSection(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="section-details">
              <p>
                <strong>Section Name:</strong>{" "}
                {selectedSection.sectionName}
              </p>

              <p>
                <strong>Class:</strong>{" "}
                {getClassName(selectedSection)}
              </p>

              <p>
                <strong>Class ID:</strong>{" "}
                {getClassId(selectedSection) || "-"}
              </p>

              <p>
                <strong>Class Teacher:</strong>{" "}
                {getTeacherName(selectedSection)}
              </p>

              <p>
                <strong>Teacher ID:</strong>{" "}
                {getTeacherId(selectedSection) || "-"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedSection.status}
              </p>
            </div>

            <button
              className="section-save-btn section-view-close"
              onClick={() => setSelectedSection(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default SectionManagement;

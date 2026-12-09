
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
  Eye,
} from "lucide-react";
import "../styles/subject-management.css";

const SUBJECT_API = "http://localhost:8080/api/subjects";
const CLASS_API = "http://localhost:8080/api/classes";
const TEACHER_API = "http://localhost:8080/api/teachers";

const emptyForm = {
  subjectCode: "",
  subjectName: "",
  description: "",
  classId: "",
  teacherId: "",
};

function SubjectManagement() {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState(null);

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

  // Get class information from Subject entity
  const getClassId = (subject) =>
    subject.schoolClass?.classId ?? subject.classId ?? "";

  const getClassName = (subject) =>
    subject.schoolClass?.className ?? subject.className ?? "-";

  // Get teacher information from Subject entity
  const getTeacherId = (subject) =>
    subject.teacher?.teacherId ?? subject.teacherId ?? "";

  const getTeacherName = (subject) => {
    const teacher = subject.teacher;

    if (!teacher) return "-";

    return `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || "-";
  };

  // Load all subjects
  const loadSubjects = async () => {
    const response = await axios.get(SUBJECT_API, {
      headers: getHeaders(),
    });

    setSubjects(
      Array.isArray(response.data) ? response.data : []
    );
  };

  // Load active classes and available teachers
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
        loadSubjects(),
        loadDropdownData(),
      ]);
    } catch (err) {
      console.error("Subject loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load subject information."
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

  const openEditForm = (subject) => {
    setEditingId(subject.subjectId);

    setForm({
      subjectCode: subject.subjectCode || "",
      subjectName: subject.subjectName || "",
      description: subject.description || "",
      classId: String(getClassId(subject)),
      teacherId: getTeacherId(subject)
        ? String(getTeacherId(subject))
        : "",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Add and update subject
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
        subjectCode: form.subjectCode.trim().toUpperCase(),
        subjectName: form.subjectName.trim(),
        description: form.description.trim(),
        classId: Number(form.classId),
        teacherId: form.teacherId
          ? Number(form.teacherId)
          : null,
      };

      if (editingId) {
        await axios.put(
          `${SUBJECT_API}/${editingId}`,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Subject updated successfully.");
      } else {
        await axios.post(
          SUBJECT_API,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Subject added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadSubjects();
    } catch (err) {
      console.error("Subject save error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save subject. Check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate and deactivate subject
  const handleStatus = async (subject) => {
    const active = subject.status === "ACTIVE";

    try {
      setError("");
      setMessage("");

      await axios.patch(
        `${SUBJECT_API}/${subject.subjectId}/status`,
        null,
        {
          params: { active: !active },
          headers: getHeaders(),
        }
      );

      setMessage(
        active
          ? "Subject deactivated successfully."
          : "Subject activated successfully."
      );

      await loadSubjects();
    } catch (err) {
      console.error("Subject status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update subject status."
      );
    }
  };

  // Soft delete subject
  const handleDelete = async (subject) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${subject.subjectName}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(
        `${SUBJECT_API}/${subject.subjectId}`,
        { headers: getHeaders() }
      );

      setMessage("Subject deactivated successfully.");
      await loadSubjects();
    } catch (err) {
      console.error("Subject delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to deactivate subject."
      );
    }
  };

  // Search subjects
  const filteredSubjects = subjects.filter((subject) => {
    const value = search.toLowerCase();

    return (
      (subject.subjectCode || "").toLowerCase().includes(value) ||
      (subject.subjectName || "").toLowerCase().includes(value) ||
      getClassName(subject).toLowerCase().includes(value) ||
      getTeacherName(subject).toLowerCase().includes(value) ||
      String(subject.subjectId).includes(value)
    );
  });

  const activeCount = subjects.filter(
    (subject) => subject.status === "ACTIVE"
  ).length;

  const inactiveCount = subjects.length - activeCount;

  return (
    <div className="subject-page">

      <div className="subject-header">
        <div>
          <h2>Subject Management</h2>
          <p>Manage subjects, classes and assigned teachers</p>
        </div>

        <button
          className="subject-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Subject
        </button>
      </div>

      {message && (
        <div className="subject-alert success">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="subject-alert error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="subject-stats">

        <div className="subject-stat-card">
          <div className="subject-stat-icon total">
            <BookOpen size={23} />
          </div>
          <div>
            <p>Total Subjects</p>
            <h3>{subjects.length}</h3>
          </div>
        </div>

        <div className="subject-stat-card">
          <div className="subject-stat-icon active">
            <UserCheck size={23} />
          </div>
          <div>
            <p>Active Subjects</p>
            <h3>{activeCount}</h3>
          </div>
        </div>

        <div className="subject-stat-card">
          <div className="subject-stat-icon inactive">
            <UserX size={23} />
          </div>
          <div>
            <p>Inactive Subjects</p>
            <h3>{inactiveCount}</h3>
          </div>
        </div>

      </div>

      <div className="subject-toolbar">
        <div className="subject-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search subject, code, class or teacher..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="subject-refresh-btn"
          onClick={loadAllData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="subject-table-container">
        <table className="subject-table">
          <thead>
            <tr>
              <th>Subject ID</th>
              <th>Subject Code</th>
              <th>Subject Name</th>
              <th>Class</th>
              <th>Teacher</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="subject-empty">
                  Loading subjects...
                </td>
              </tr>
            ) : filteredSubjects.length === 0 ? (
              <tr>
                <td colSpan="7" className="subject-empty">
                  No subjects found.
                </td>
              </tr>
            ) : (
              filteredSubjects.map((subject) => {
                const active = subject.status === "ACTIVE";

                return (
                  <tr key={subject.subjectId}>
                    <td>#{subject.subjectId}</td>

                    <td className="subject-code">
                      {subject.subjectCode}
                    </td>

                    <td className="subject-name">
                      {subject.subjectName}
                    </td>

                    <td>{getClassName(subject)}</td>

                    <td>{getTeacherName(subject)}</td>

                    <td>
                      <span
                        className={`subject-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {subject.status}
                      </span>
                    </td>

                    <td>
                      <div className="subject-actions">

                        <button
                          className="subject-view-action"
                          title="View"
                          onClick={() => setSelectedSubject(subject)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="subject-edit-action"
                          title="Edit"
                          onClick={() => openEditForm(subject)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="subject-status-action"
                          title={active ? "Deactivate" : "Activate"}
                          onClick={() => handleStatus(subject)}
                        >
                          {active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>

                        <button
                          className="subject-delete-action"
                          title="Deactivate subject"
                          onClick={() => handleDelete(subject)}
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
        <div className="subject-modal-overlay">
          <div className="subject-modal">

            <div className="subject-modal-header">
              <div>
                <h3>
                  {editingId ? "Edit Subject" : "Add New Subject"}
                </h3>
                <p>Enter subject information below</p>
              </div>

              <button
                className="subject-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="subject-form-group">
                <label>Subject Code *</label>
                <input
                  type="text"
                  name="subjectCode"
                  value={form.subjectCode}
                  onChange={handleChange}
                  placeholder="Example: MAT101"
                  maxLength="30"
                  required
                />
              </div>

              <div className="subject-form-group">
                <label>Subject Name *</label>
                <input
                  type="text"
                  name="subjectName"
                  value={form.subjectName}
                  onChange={handleChange}
                  placeholder="Example: Mathematics"
                  maxLength="100"
                  required
                />
              </div>

              <div className="subject-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter subject description"
                  rows="3"
                />
              </div>

              <div className="subject-form-group">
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
                    No active classes found. Create an active class first.
                  </small>
                )}
              </div>

              <div className="subject-form-group">
                <label>Assign Teacher (Optional)</label>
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

              <div className="subject-form-buttons">
                <button
                  type="button"
                  className="subject-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="subject-save-btn"
                  disabled={saving || classes.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Subject"
                    : "Save Subject"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {selectedSubject && (
        <div className="subject-modal-overlay">
          <div className="subject-view-modal">

            <div className="subject-modal-header">
              <div>
                <h3>Subject Details</h3>
                <p>Subject ID: #{selectedSubject.subjectId}</p>
              </div>

              <button
                className="subject-close-btn"
                onClick={() => setSelectedSubject(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="subject-details">
              <p>
                <strong>Subject Code:</strong>{" "}
                {selectedSubject.subjectCode}
              </p>

              <p>
                <strong>Subject Name:</strong>{" "}
                {selectedSubject.subjectName}
              </p>

              <p>
                <strong>Class:</strong>{" "}
                {getClassName(selectedSubject)}
              </p>

              <p>
                <strong>Class ID:</strong>{" "}
                {getClassId(selectedSubject) || "-"}
              </p>

              <p>
                <strong>Teacher:</strong>{" "}
                {getTeacherName(selectedSubject)}
              </p>

              <p>
                <strong>Teacher ID:</strong>{" "}
                {getTeacherId(selectedSubject) || "-"}
              </p>

              <p className="full-width">
                <strong>Description:</strong>{" "}
                {selectedSubject.description || "-"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {selectedSubject.status}
              </p>
            </div>

            <button
              className="subject-save-btn subject-view-close"
              onClick={() => setSelectedSubject(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default SubjectManagement;

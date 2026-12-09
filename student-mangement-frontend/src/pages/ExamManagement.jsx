
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  X,
  CalendarDays,
  ClipboardList,
  BookOpen,
  Ban,
  Eye,
  RefreshCw
} from "lucide-react";
import "../styles/exam-management.css";

const API_URL = "http://localhost:8080/api";

const emptyForm = {
  examName: "",
  examType: "",
  startDate: "",
  endDate: "",
  academicYear: "",
  classId: ""
};

function ExamManagement() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [viewExam, setViewExam] = useState(null);

  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const getErrorMessage = (err) => {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Something went wrong. Please try again."
    );
  };

  const fetchExams = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/exams`, {
        headers: getHeaders()
      });

      setExams(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${API_URL}/classes/active`, {
        headers: getHeaders()
      });

      setClasses(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    fetchExams();
    fetchClasses();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (exam) => {
    if (exam.status === "CANCELLED") {
      setError("Cancelled exam cannot be edited.");
      return;
    }

    setEditingId(exam.examId);

    setForm({
      examName: exam.examName || "",
      examType: exam.examType || "",
      startDate: exam.startDate || "",
      endDate: exam.endDate || "",
      academicYear: exam.academicYear || "",
      classId: exam.schoolClass?.classId
        ? String(exam.schoolClass.classId)
        : ""
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.examName.trim() ||
      !form.startDate ||
      !form.endDate ||
      !form.academicYear.trim() ||
      !form.classId
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    const payload = {
      examName: form.examName.trim(),
      examType: form.examType,
      startDate: form.startDate,
      endDate: form.endDate,
      academicYear: form.academicYear.trim(),
      classId: Number(form.classId)
    };

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(`${API_URL}/exams/${editingId}`, payload, {
          headers: getHeaders()
        });

        setSuccess("Exam updated successfully.");
      } else {
        await axios.post(`${API_URL}/exams`, payload, {
          headers: getHeaders()
        });

        setSuccess("Exam created successfully.");
      }

      closeForm();
      await fetchExams();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelExam = async (exam) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${exam.examName}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.patch(
        `${API_URL}/exams/${exam.examId}/cancel`,
        {},
        { headers: getHeaders() }
      );

      setSuccess("Exam cancelled successfully.");
      await fetchExams();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteExam = async (exam) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${exam.examName}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await axios.delete(`${API_URL}/exams/${exam.examId}`, {
        headers: getHeaders()
      });

      setSuccess("Exam cancelled successfully.");
      await fetchExams();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const className = exam.schoolClass?.className || "";

      const matchesSearch =
        exam.examName?.toLowerCase().includes(search.toLowerCase()) ||
        exam.examType?.toLowerCase().includes(search.toLowerCase()) ||
        className.toLowerCase().includes(search.toLowerCase());

      const matchesYear =
        yearFilter === "ALL" || exam.academicYear === yearFilter;

      const matchesStatus =
        statusFilter === "ALL" || exam.status === statusFilter;

      return matchesSearch && matchesYear && matchesStatus;
    });
  }, [exams, search, yearFilter, statusFilter]);

  const academicYears = [
    ...new Set(exams.map((exam) => exam.academicYear).filter(Boolean))
  ];

  const totalExams = exams.length;
  const upcomingExams = exams.filter(
    (exam) => exam.status === "UPCOMING"
  ).length;
  const cancelledExams = exams.filter(
    (exam) => exam.status === "CANCELLED"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "UPCOMING":
        return "exam-status upcoming";
      case "ONGOING":
        return "exam-status ongoing";
      case "COMPLETED":
        return "exam-status completed";
      case "CANCELLED":
        return "exam-status cancelled";
      default:
        return "exam-status";
    }
  };

  return (
    <div className="exam-page">
      <div className="exam-page-header">
        <div>
          <h2>Exam Management</h2>
          <p>Create, manage and track school examinations.</p>
        </div>

        <button className="exam-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Exam
        </button>
      </div>

      {error && (
        <div className="exam-alert error-alert">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="exam-alert success-alert">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="exam-stat-grid">
        <div className="exam-stat-card">
          <div className="exam-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total Exams</span>
            <h3>{totalExams}</h3>
          </div>
        </div>

        <div className="exam-stat-card">
          <div className="exam-stat-icon orange">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Upcoming Exams</span>
            <h3>{upcomingExams}</h3>
          </div>
        </div>

        <div className="exam-stat-card">
          <div className="exam-stat-icon red">
            <Ban size={22} />
          </div>
          <div>
            <span>Cancelled Exams</span>
            <h3>{cancelledExams}</h3>
          </div>
        </div>
      </div>

      <div className="exam-toolbar">
        <div className="exam-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search exam, type or class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
        >
          <option value="ALL">All Academic Years</option>
          {academicYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Status</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <button
          className="exam-refresh-btn"
          onClick={fetchExams}
          title="Refresh"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="exam-table-card">
        <div className="exam-table-heading">
          <div>
            <h3>Examination List</h3>
            <p>{filteredExams.length} exam(s) found</p>
          </div>
        </div>

        {loading ? (
          <div className="exam-loading">Loading exams...</div>
        ) : (
          <div className="exam-table-wrapper">
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Exam Name</th>
                  <th>Exam Type</th>
                  <th>Class</th>
                  <th>Academic Year</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredExams.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="exam-empty">
                      No exams found.
                    </td>
                  </tr>
                ) : (
                  filteredExams.map((exam) => (
                    <tr key={exam.examId}>
                      <td className="exam-name-cell">
                        {exam.examName}
                      </td>
                      <td>{exam.examType || "-"}</td>
                      <td>{exam.schoolClass?.className || "-"}</td>
                      <td>{exam.academicYear || "-"}</td>
                      <td>{exam.startDate || "-"}</td>
                      <td>{exam.endDate || "-"}</td>
                      <td>
                        <span className={getStatusClass(exam.status)}>
                          {exam.status || "N/A"}
                        </span>
                      </td>
                      <td>
                        <div className="exam-actions">
                          <button
                            className="exam-action view"
                            title="View"
                            onClick={() => setViewExam(exam)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="exam-action edit"
                            title="Edit"
                            disabled={exam.status === "CANCELLED"}
                            onClick={() => openEditForm(exam)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="exam-action cancel"
                            title="Cancel exam"
                            disabled={exam.status === "CANCELLED"}
                            onClick={() => handleCancelExam(exam)}
                          >
                            <Ban size={16} />
                          </button>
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
        <div className="exam-modal-overlay">
          <div className="exam-modal">
            <div className="exam-modal-header">
              <div>
                <h3>{editingId ? "Edit Exam" : "Add New Exam"}</h3>
                <p>Enter examination details below.</p>
              </div>

              <button className="exam-close-btn" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="exam-form-grid">
                <div className="exam-form-group">
                  <label>Exam Name *</label>
                  <input
                    type="text"
                    name="examName"
                    value={form.examName}
                    onChange={handleChange}
                    placeholder="Example: Quarterly Examination"
                    required
                  />
                </div>

                <div className="exam-form-group">
                  <label>Exam Type</label>
                  <select
                    name="examType"
                    value={form.examType}
                    onChange={handleChange}
                  >
                    <option value="">Select Exam Type</option>
                    <option value="UNIT_TEST">Unit Test</option>
                    <option value="QUARTERLY">Quarterly</option>
                    <option value="HALF_YEARLY">Half Yearly</option>
                    <option value="ANNUAL">Annual</option>
                    <option value="MODEL">Model Exam</option>
                  </select>
                </div>

                <div className="exam-form-group">
                  <label>Class *</label>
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
                </div>

                <div className="exam-form-group">
                  <label>Academic Year *</label>
                  <input
                    type="text"
                    name="academicYear"
                    value={form.academicYear}
                    onChange={handleChange}
                    placeholder="Example: 2026-2027"
                    required
                  />
                </div>

                <div className="exam-form-group">
                  <label>Start Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="exam-form-group">
                  <label>End Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="exam-form-actions">
                <button
                  type="button"
                  className="exam-secondary-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="exam-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Exam"
                    : "Create Exam"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewExam && (
        <div className="exam-modal-overlay">
          <div className="exam-view-modal">
            <div className="exam-modal-header">
              <div>
                <h3>Exam Details</h3>
                <p>Examination information</p>
              </div>

              <button
                className="exam-close-btn"
                onClick={() => setViewExam(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="exam-detail-list">
              <div>
                <span>Exam Name</span>
                <strong>{viewExam.examName}</strong>
              </div>
              <div>
                <span>Exam Type</span>
                <strong>{viewExam.examType || "-"}</strong>
              </div>
              <div>
                <span>Class</span>
                <strong>{viewExam.schoolClass?.className || "-"}</strong>
              </div>
              <div>
                <span>Academic Year</span>
                <strong>{viewExam.academicYear || "-"}</strong>
              </div>
              <div>
                <span>Start Date</span>
                <strong>{viewExam.startDate || "-"}</strong>
              </div>
              <div>
                <span>End Date</span>
                <strong>{viewExam.endDate || "-"}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span className={getStatusClass(viewExam.status)}>
                    {viewExam.status || "N/A"}
                  </span>
                </strong>
              </div>
            </div>

            <div className="exam-form-actions">
              <button
                className="exam-secondary-btn"
                onClick={() => setViewExam(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExamManagement;

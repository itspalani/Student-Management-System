
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  CalendarCheck,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Pencil,
  Trash2,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";
import "../styles/attendance-management.css";

const API_URL = "http://localhost:8080/api";

const STATUS_OPTIONS = ["PRESENT", "ABSENT", "LATE", "HALF_DAY", "LEAVE"];

const emptyForm = {
  studentId: "",
  attendanceDate: new Date().toISOString().split("T")[0],
  status: "PRESENT",
  remarks: "",
};

function AttendanceManagement() {
  const [attendanceList, setAttendanceList] = useState([]);
  const [students, setStudents] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState(null);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [attendanceResponse, studentResponse] = await Promise.all([
        api.get("/attendance"),
        api.get("/students/active"),
      ]);

      setAttendanceList(
        Array.isArray(attendanceResponse.data)
          ? attendanceResponse.data
          : []
      );

      setStudents(
        Array.isArray(studentResponse.data) ? studentResponse.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load attendance. Please check your login and backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Load data when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStudentName = (student) => {
    if (!student) return "Unknown Student";

    return `${student.firstName || ""} ${student.lastName || ""}`.trim();
  };

  const getStudentDetails = (studentId) => {
    return students.find(
      (student) => String(student.studentId) === String(studentId)
    );
  };

  const filteredAttendance = useMemo(() => {
    return attendanceList.filter((item) => {
      const student = item.student;
      const studentName = getStudentName(student).toLowerCase();
      const admissionNumber = (student?.admissionNumber || "").toLowerCase();

      const matchesSearch =
        studentName.includes(search.toLowerCase()) ||
        admissionNumber.includes(search.toLowerCase());

      const matchesDate =
        !dateFilter || item.attendanceDate === dateFilter;

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      return matchesSearch && matchesDate && matchesStatus;
    });
  }, [attendanceList, search, dateFilter, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: attendanceList.length,
      present: attendanceList.filter((a) => a.status === "PRESENT").length,
      absent: attendanceList.filter((a) => a.status === "ABSENT").length,
      late: attendanceList.filter((a) => a.status === "LATE").length,
    };
  }, [attendanceList]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.attendanceId);

    setForm({
      studentId: item.student?.studentId || "",
      attendanceDate: item.attendanceDate || "",
      status: item.status || "PRESENT",
      remarks: item.remarks || "",
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.studentId) {
      setError("Please select a student.");
      return;
    }

    if (!form.attendanceDate) {
      setError("Please select attendance date.");
      return;
    }

    if (form.attendanceDate > new Date().toISOString().split("T")[0]) {
      setError("Future attendance date is not allowed.");
      return;
    }

    const requestData = {
      studentId: Number(form.studentId),
      attendanceDate: form.attendanceDate,
      status: form.status,
      remarks: form.remarks.trim(),
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/attendance/${editingId}`, requestData);
        setSuccess("Attendance updated successfully.");
      } else {
        await api.post("/attendance", requestData);
        setSuccess("Attendance added successfully.");
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save attendance. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attendance record?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/attendance/${id}`);
      setSuccess("Attendance deleted successfully.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete attendance. Admin permission may be required."
      );
    }
  };

  const getStatusClass = (status) => {
    return (status || "").toLowerCase().replace("_", "-");
  };

  const formatStatus = (status) => {
    return (status || "").replace("_", " ");
  };

  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <div>
          <h1>Attendance Management</h1>
          <p>Manage and monitor student daily attendance</p>
        </div>

        <div className="attendance-header-actions">
          <button className="attendance-refresh-btn" onClick={loadData}>
            <RefreshCw size={17} />
            Refresh
          </button>

          <button className="attendance-add-btn" onClick={openAddForm}>
            <Plus size={18} />
            Mark Attendance
          </button>
        </div>
      </div>

      {error && !showForm && (
        <div className="attendance-alert error-alert">{error}</div>
      )}

      {success && (
        <div className="attendance-alert success-alert">{success}</div>
      )}

      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <div className="attendance-stat-icon total-icon">
            <Users size={22} />
          </div>
          <div>
            <span>Total Records</span>
            <h2>{counts.total}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon present-icon">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Present</span>
            <h2>{counts.present}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon absent-icon">
            <XCircle size={22} />
          </div>
          <div>
            <span>Absent</span>
            <h2>{counts.absent}</h2>
          </div>
        </div>

        <div className="attendance-stat-card">
          <div className="attendance-stat-icon late-icon">
            <Clock size={22} />
          </div>
          <div>
            <span>Late</span>
            <h2>{counts.late}</h2>
          </div>
        </div>
      </div>

      <div className="attendance-table-card">
        <div className="attendance-filter-row">
          <div className="attendance-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search student name or admission number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <input
            className="attendance-date-filter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />

          <select
            className="attendance-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="attendance-table-heading">
          <div>
            <h2>Attendance Records</h2>
            <p>{filteredAttendance.length} records found</p>
          </div>
        </div>

        {loading ? (
          <div className="attendance-empty">
            <RefreshCw size={25} />
            <p>Loading attendance records...</p>
          </div>
        ) : (
          <div className="attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Admission No.</th>
                  <th>Class</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendance.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="attendance-no-data">
                      <CalendarCheck size={30} />
                      <span>No attendance records found</span>
                    </td>
                  </tr>
                ) : (
                  filteredAttendance.map((item) => (
                    <tr key={item.attendanceId}>
                      <td>#{item.attendanceId}</td>

                      <td>
                        <div className="attendance-student-cell">
                          <div className="attendance-avatar">
                            {item.student?.firstName?.charAt(0) || "S"}
                          </div>
                          <span>{getStudentName(item.student)}</span>
                        </div>
                      </td>

                      <td>{item.student?.admissionNumber || "-"}</td>

                      <td>
                        {item.schoolClass?.className ||
                          item.student?.schoolClass?.className ||
                          "-"}
                        {item.classSection?.sectionName
                          ? ` - ${item.classSection.sectionName}`
                          : ""}
                      </td>

                      <td>{item.attendanceDate || "-"}</td>

                      <td>
                        <span
                          className={`attendance-status ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {formatStatus(item.status)}
                        </span>
                      </td>

                      <td className="attendance-remarks">
                        {item.remarks || "-"}
                      </td>

                      <td>
                        <div className="attendance-actions">
                          <button
                            className="attendance-view-action"
                            title="View"
                            onClick={() => setSelectedAttendance(item)}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            className="attendance-edit-action"
                            title="Edit"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="attendance-delete-action"
                            title="Delete"
                            onClick={() => handleDelete(item.attendanceId)}
                          >
                            <Trash2 size={16} />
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
        <div className="attendance-modal-overlay">
          <div className="attendance-modal">
            <div className="attendance-modal-header">
              <div>
                <h2>{editingId ? "Edit Attendance" : "Mark Attendance"}</h2>
                <p>Enter the student attendance details</p>
              </div>

              <button className="attendance-close-btn" onClick={closeForm}>
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="attendance-alert error-alert">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="attendance-form-group">
                <label>Student *</label>
                <select
                  name="studentId"
                  value={form.studentId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option
                      key={student.studentId}
                      value={student.studentId}
                    >
                      {student.admissionNumber} - {getStudentName(student)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="attendance-form-group">
                <label>Attendance Date *</label>
                <input
                  type="date"
                  name="attendanceDate"
                  value={form.attendanceDate}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="attendance-form-group">
                <label>Attendance Status *</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="attendance-form-group">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  placeholder="Enter remarks (optional)"
                  maxLength={500}
                  rows={3}
                />
                <small>{form.remarks.length}/500 characters</small>
              </div>

              <div className="attendance-form-actions">
                <button
                  type="button"
                  className="attendance-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="attendance-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Attendance"
                    : "Save Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAttendance && (
        <div className="attendance-modal-overlay">
          <div className="attendance-modal attendance-view-modal">
            <div className="attendance-modal-header">
              <div>
                <h2>Attendance Details</h2>
                <p>Record #{selectedAttendance.attendanceId}</p>
              </div>

              <button
                className="attendance-close-btn"
                onClick={() => setSelectedAttendance(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="attendance-detail-list">
              <div>
                <span>Student Name</span>
                <strong>{getStudentName(selectedAttendance.student)}</strong>
              </div>

              <div>
                <span>Admission Number</span>
                <strong>
                  {selectedAttendance.student?.admissionNumber || "-"}
                </strong>
              </div>

              <div>
                <span>Class</span>
                <strong>
                  {selectedAttendance.schoolClass?.className ||
                    selectedAttendance.student?.schoolClass?.className ||
                    "-"}
                </strong>
              </div>

              <div>
                <span>Section</span>
                <strong>
                  {selectedAttendance.classSection?.sectionName ||
                    selectedAttendance.student?.classSection?.sectionName ||
                    "-"}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{selectedAttendance.attendanceDate}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>
                  {formatStatus(selectedAttendance.status)}
                </strong>
              </div>

              <div>
                <span>Remarks</span>
                <strong>{selectedAttendance.remarks || "-"}</strong>
              </div>
            </div>

            <button
              className="attendance-submit-btn attendance-view-close"
              onClick={() => setSelectedAttendance(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AttendanceManagement;

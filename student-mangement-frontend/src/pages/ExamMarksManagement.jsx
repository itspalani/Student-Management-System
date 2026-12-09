
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Award,
  ClipboardList,
  Users,
  BookOpen,
} from "lucide-react";
import "../styles/exam-marks-management.css";

const API = "http://localhost:8080/api";

const emptyForm = {
  studentId: "",
  examId: "",
  subjectId: "",
  totalMarks: "",
  obtainedMarks: "",
  grade: "",
  remarks: "",
  publishedDate: "",
};

function ExamMarksManagement() {
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("");
  const [studentFilter, setStudentFilter] = useState("");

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
      const [marksRes, studentsRes, examsRes, subjectsRes] =
        await Promise.all([
          axios.get(`${API}/exam-marks`, authConfig),
          axios.get(`${API}/students/active`, authConfig),
          axios.get(`${API}/exams/active`, authConfig),
          axios.get(`${API}/subjects/active`, authConfig),
        ]);

      setMarks(Array.isArray(marksRes.data) ? marksRes.data : []);
      setStudents(Array.isArray(studentsRes.data) ? studentsRes.data : []);
      setExams(Array.isArray(examsRes.data) ? examsRes.data : []);
      setSubjects(Array.isArray(subjectsRes.data) ? subjectsRes.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to load exam marks data."
      );
    } finally {
      setLoading(false);
    }
  };

  const getStudentName = (student) => {
    if (!student) return "-";
    return `${student.firstName || ""} ${student.lastName || ""}`.trim();
  };

  const getExamName = (exam) => exam?.examName || "-";

  const getSubjectName = (subject) => subject?.subjectName || "-";

  const filteredMarks = useMemo(() => {
    return marks.filter((mark) => {
      const studentName = getStudentName(mark.student).toLowerCase();
      const admissionNumber =
        mark.student?.admissionNumber?.toLowerCase() || "";
      const examName = getExamName(mark.exam).toLowerCase();
      const subjectName = getSubjectName(mark.subject).toLowerCase();

      const searchMatch =
        studentName.includes(search.toLowerCase()) ||
        admissionNumber.includes(search.toLowerCase()) ||
        examName.includes(search.toLowerCase()) ||
        subjectName.includes(search.toLowerCase());

      const examMatch =
        !examFilter ||
        String(mark.exam?.examId) === String(examFilter);

      const studentMatch =
        !studentFilter ||
        String(mark.student?.studentId) === String(studentFilter);

      return searchMatch && examMatch && studentMatch;
    });
  }, [marks, search, examFilter, studentFilter]);

  const totalRecords = marks.length;

  const averagePercentage = marks.length
    ? (
        marks.reduce((sum, mark) => {
          const total = Number(mark.totalMarks) || 0;
          const obtained = Number(mark.obtainedMarks) || 0;
          return sum + (total > 0 ? (obtained / total) * 100 : 0);
        }, 0) / marks.length
      ).toFixed(1)
    : "0.0";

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
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (mark) => {
    setEditingId(mark.markId);
    setForm({
      studentId: mark.student?.studentId || "",
      examId: mark.exam?.examId || "",
      subjectId: mark.subject?.subjectId || "",
      totalMarks: mark.totalMarks ?? "",
      obtainedMarks: mark.obtainedMarks ?? "",
      grade: mark.grade || "",
      remarks: mark.remarks || "",
      publishedDate: mark.publishedDate || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const total = Number(form.totalMarks);
    const obtained = Number(form.obtainedMarks);

    if (!form.studentId || !form.examId || !form.subjectId) {
      setError("Please select Student, Exam and Subject.");
      return;
    }

    if (!total || total <= 0) {
      setError("Total marks must be greater than zero.");
      return;
    }

    if (obtained < 0 || obtained > total) {
      setError("Obtained marks must be between 0 and Total Marks.");
      return;
    }

    const payload = {
      studentId: Number(form.studentId),
      examId: Number(form.examId),
      subjectId: Number(form.subjectId),
      totalMarks: total,
      obtainedMarks: obtained,
      grade: form.grade.trim(),
      remarks: form.remarks.trim(),
      publishedDate: form.publishedDate || null,
    };

    setSaving(true);

    try {
      if (editingId) {
        await axios.put(
          `${API}/exam-marks/${editingId}`,
          payload,
          authConfig
        );
        setSuccess("Exam mark updated successfully.");
      } else {
        await axios.post(
          `${API}/exam-marks`,
          payload,
          authConfig
        );
        setSuccess("Exam mark added successfully.");
      }

      closeForm();
      await loadInitialData();
      setSuccess(
        editingId
          ? "Exam mark updated successfully."
          : "Exam mark added successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save exam mark. Please check the entered details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this exam mark?"
    );

    if (!confirmDelete) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(`${API}/exam-marks/${id}`, authConfig);
      setSuccess("Exam mark deleted successfully.");
      await loadInitialData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to delete exam mark."
      );
    }
  };

  return (
    <div className="exam-marks-page">
      <div className="exam-marks-header">
        <div>
          <h2>Exam Marks Management</h2>
          <p>Manage student examination marks and grades</p>
        </div>

        <button className="exam-marks-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Exam Marks
        </button>
      </div>

      {error && !showForm && (
        <div className="exam-marks-alert error-alert">{error}</div>
      )}

      {success && (
        <div className="exam-marks-alert success-alert">{success}</div>
      )}

      <div className="exam-marks-stats">
        <div className="exam-marks-stat-card">
          <div className="exam-marks-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total Mark Records</span>
            <h3>{totalRecords}</h3>
          </div>
        </div>

        <div className="exam-marks-stat-card">
          <div className="exam-marks-stat-icon green">
            <Users size={22} />
          </div>
          <div>
            <span>Active Students</span>
            <h3>{students.length}</h3>
          </div>
        </div>

        <div className="exam-marks-stat-card">
          <div className="exam-marks-stat-icon purple">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Available Exams</span>
            <h3>{exams.length}</h3>
          </div>
        </div>

        <div className="exam-marks-stat-card">
          <div className="exam-marks-stat-icon orange">
            <Award size={22} />
          </div>
          <div>
            <span>Average Percentage</span>
            <h3>{averagePercentage}%</h3>
          </div>
        </div>
      </div>

      <div className="exam-marks-toolbar">
        <div className="exam-marks-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search student, admission no, exam or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
        >
          <option value="">All Exams</option>
          {exams.map((exam) => (
            <option key={exam.examId} value={exam.examId}>
              {exam.examName}
            </option>
          ))}
        </select>

        <select
          value={studentFilter}
          onChange={(e) => setStudentFilter(e.target.value)}
        >
          <option value="">All Students</option>
          {students.map((student) => (
            <option key={student.studentId} value={student.studentId}>
              {getStudentName(student)}
            </option>
          ))}
        </select>

        <button
          className="exam-marks-refresh-btn"
          onClick={loadInitialData}
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="exam-marks-table-card">
        <div className="exam-marks-table-heading">
          <h3>Student Exam Results</h3>
          <span>{filteredMarks.length} records</span>
        </div>

        {loading ? (
          <div className="exam-marks-empty">Loading exam marks...</div>
        ) : (
          <div className="exam-marks-table-wrapper">
            <table className="exam-marks-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Exam</th>
                  <th>Subject</th>
                  <th>Total</th>
                  <th>Obtained</th>
                  <th>Percentage</th>
                  <th>Grade</th>
                  <th>Published Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMarks.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="exam-marks-empty">
                      No exam marks found.
                    </td>
                  </tr>
                ) : (
                  filteredMarks.map((mark, index) => {
                    const total = Number(mark.totalMarks) || 0;
                    const obtained = Number(mark.obtainedMarks) || 0;
                    const percentage =
                      total > 0
                        ? ((obtained / total) * 100).toFixed(1)
                        : "0.0";

                    return (
                      <tr key={mark.markId}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{getStudentName(mark.student)}</strong>
                          <small>
                            {mark.student?.admissionNumber || "-"}
                          </small>
                        </td>
                        <td>{getExamName(mark.exam)}</td>
                        <td>{getSubjectName(mark.subject)}</td>
                        <td>{total}</td>
                        <td>{obtained}</td>
                        <td>{percentage}%</td>
                        <td>
                          <span className="exam-marks-grade">
                            {mark.grade || "-"}
                          </span>
                        </td>
                        <td>{mark.publishedDate || "-"}</td>
                        <td>
                          <div className="exam-marks-actions">
                            <button
                              className="edit-action"
                              title="Edit"
                              onClick={() => openEditForm(mark)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="delete-action"
                              title="Delete"
                              onClick={() => handleDelete(mark.markId)}
                            >
                              <Trash2 size={16} />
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
        )}
      </div>

      {showForm && (
        <div className="exam-marks-modal-overlay">
          <div className="exam-marks-modal">
            <div className="exam-marks-modal-header">
              <div>
                <h3>{editingId ? "Update Exam Marks" : "Add Exam Marks"}</h3>
                <p>Enter student examination details</p>
              </div>
              <button className="modal-close-btn" onClick={closeForm}>
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="exam-marks-alert error-alert">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="exam-marks-form-grid">
                <div className="exam-marks-form-group">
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
                        {getStudentName(student)} (
                        {student.admissionNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="exam-marks-form-group">
                  <label>Exam *</label>
                  <select
                    name="examId"
                    value={form.examId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Exam</option>
                    {exams.map((exam) => (
                      <option key={exam.examId} value={exam.examId}>
                        {exam.examName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="exam-marks-form-group">
                  <label>Subject *</label>
                  <select
                    name="subjectId"
                    value={form.subjectId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option
                        key={subject.subjectId}
                        value={subject.subjectId}
                      >
                        {subject.subjectName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="exam-marks-form-group">
                  <label>Total Marks *</label>
                  <input
                    type="number"
                    name="totalMarks"
                    min="0.01"
                    step="0.01"
                    value={form.totalMarks}
                    onChange={handleChange}
                    placeholder="Enter total marks"
                    required
                  />
                </div>

                <div className="exam-marks-form-group">
                  <label>Obtained Marks *</label>
                  <input
                    type="number"
                    name="obtainedMarks"
                    min="0"
                    step="0.01"
                    value={form.obtainedMarks}
                    onChange={handleChange}
                    placeholder="Enter obtained marks"
                    required
                  />
                </div>

                <div className="exam-marks-form-group">
                  <label>Grade</label>
                  <input
                    type="text"
                    name="grade"
                    value={form.grade}
                    onChange={handleChange}
                    placeholder="Example: A, B, A+"
                  />
                </div>

                <div className="exam-marks-form-group">
                  <label>Published Date</label>
                  <input
                    type="date"
                    name="publishedDate"
                    value={form.publishedDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="exam-marks-form-group full-width">
                  <label>Remarks</label>
                  <textarea
                    name="remarks"
                    rows="3"
                    value={form.remarks}
                    onChange={handleChange}
                    placeholder="Enter remarks"
                  />
                </div>
              </div>

              <div className="exam-marks-form-actions">
                <button
                  type="button"
                  className="exam-marks-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="exam-marks-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Marks"
                    : "Save Marks"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExamMarksManagement;

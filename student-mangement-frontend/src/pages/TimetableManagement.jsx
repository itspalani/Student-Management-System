
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  CalendarDays,
  Users,
  BookOpen,
  Clock,
} from "lucide-react";
import "../styles/timetable-management.css";

const API = "http://localhost:8080/api";

const emptyForm = {
  classId: "",
  sectionId: "",
  subjectId: "",
  teacherId: "",
  dayOfWeek: "",
  startTime: "",
  endTime: "",
  roomNumber: "",
};

const days = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

function TimetableManagement() {
  const [timetableList, setTimetableList] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");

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

  const getErrorMessage = (err, fallback) =>
    err.response?.data?.message ||
    err.response?.data?.error ||
    fallback;

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        timetableRes,
        classRes,
        teacherRes,
      ] = await Promise.all([
        axios.get(`${API}/timetables`, authConfig),
        axios.get(`${API}/classes/active`, authConfig),
        axios.get(`${API}/teachers`, authConfig),
      ]);

      setTimetableList(
        Array.isArray(timetableRes.data)
          ? timetableRes.data
          : []
      );

      setClasses(
        Array.isArray(classRes.data)
          ? classRes.data
          : []
      );

      setTeachers(
        Array.isArray(teacherRes.data)
          ? teacherRes.data.filter(
              (teacher) =>
                teacher.employmentStatus === "ACTIVE"
            )
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load timetable data."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const getClassName = (item) =>
    item.schoolClass?.className || "-";

  const getSectionName = (item) =>
    item.classSection?.sectionName || "-";

  const getSubjectName = (item) =>
    item.subject?.subjectName || "-";

  const getTeacherName = (item) => {
    const teacher = item.teacher;

    if (!teacher) return "-";

    return `${teacher.firstName || ""} ${
      teacher.lastName || ""
    }`.trim();
  };

  const filteredTimetable = useMemo(() => {
    return timetableList.filter((item) => {
      const searchText = [
        getClassName(item),
        getSectionName(item),
        getSubjectName(item),
        getTeacherName(item),
        item.dayOfWeek,
        item.roomNumber,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchText.includes(search.toLowerCase());

      const matchesClass =
        !classFilter ||
        String(item.schoolClass?.classId) ===
          String(classFilter);

      const matchesSection =
        !sectionFilter ||
        String(item.classSection?.sectionId) ===
          String(sectionFilter);

      const matchesDay =
        !dayFilter || item.dayOfWeek === dayFilter;

      return (
        matchesSearch &&
        matchesClass &&
        matchesSection &&
        matchesDay
      );
    });
  }, [
    timetableList,
    search,
    classFilter,
    sectionFilter,
    dayFilter,
  ]);

  const handleClassFilter = async (e) => {
    const classId = e.target.value;
    setClassFilter(classId);
    setSectionFilter("");

    if (!classId) {
      setSections([]);
      return;
    }

    try {
      const response = await axios.get(
        `${API}/sections/class/${classId}`,
        authConfig
      );

      setSections(
        Array.isArray(response.data)
          ? response.data.filter(
              (section) => section.status === "ACTIVE"
            )
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load sections.")
      );
    }
  };

  const loadClassOptions = async (classId) => {
    if (!classId) {
      setSections([]);
      setSubjects([]);
      return;
    }

    try {
      const [sectionRes, subjectRes] = await Promise.all([
        axios.get(
          `${API}/sections/class/${classId}`,
          authConfig
        ),
        axios.get(
          `${API}/subjects/class/${classId}`,
          authConfig
        ),
      ]);

      setSections(
        Array.isArray(sectionRes.data)
          ? sectionRes.data.filter(
              (section) => section.status === "ACTIVE"
            )
          : []
      );

      setSubjects(
        Array.isArray(subjectRes.data)
          ? subjectRes.data.filter(
              (subject) => subject.status === "ACTIVE"
            )
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load class sections and subjects."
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
    const classId = item.schoolClass?.classId;

    setEditingId(item.timetableId);
    setError("");
    setSuccess("");

    setForm({
      classId: classId || "",
      sectionId: item.classSection?.sectionId || "",
      subjectId: item.subject?.subjectId || "",
      teacherId: item.teacher?.teacherId || "",
      dayOfWeek: item.dayOfWeek || "",
      startTime: item.startTime?.slice(0, 5) || "",
      endTime: item.endTime?.slice(0, 5) || "",
      roomNumber: item.roomNumber || "",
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
      !form.classId ||
      !form.sectionId ||
      !form.subjectId ||
      !form.teacherId ||
      !form.dayOfWeek ||
      !form.startTime ||
      !form.endTime
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("End time must be after start time.");
      return;
    }

    const payload = {
      classId: Number(form.classId),
      sectionId: Number(form.sectionId),
      subjectId: Number(form.subjectId),
      teacherId: Number(form.teacherId),
      dayOfWeek: form.dayOfWeek,
      startTime: form.startTime,
      endTime: form.endTime,
      roomNumber: form.roomNumber.trim(),
    };

    setSaving(true);

    try {
      if (editingId) {
        await axios.put(
          `${API}/timetables/${editingId}`,
          payload,
          authConfig
        );
      } else {
        await axios.post(
          `${API}/timetables`,
          payload,
          authConfig
        );
      }

      closeForm();
      await loadInitialData();

      setSuccess(
        editingId
          ? "Timetable updated successfully."
          : "Timetable created successfully."
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to save timetable."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this timetable?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(
        `${API}/timetables/${id}`,
        authConfig
      );

      await loadInitialData();
      setSuccess("Timetable deleted successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to delete timetable.")
      );
    }
  };

  const formatTime = (time) => {
    if (!time) return "-";

    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="timetable-page">
      <div className="timetable-header">
        <div>
          <h2>Timetable Management</h2>
          <p>Create and manage class schedules</p>
        </div>

        <button
          className="timetable-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Timetable
        </button>
      </div>

      {error && !showForm && (
        <div className="timetable-alert error-alert">
          {error}
        </div>
      )}

      {success && (
        <div className="timetable-alert success-alert">
          {success}
        </div>
      )}

      <div className="timetable-stats">
        <div className="timetable-stat-card">
          <div className="timetable-stat-icon blue">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Total Schedules</span>
            <h3>{timetableList.length}</h3>
          </div>
        </div>

        <div className="timetable-stat-card">
          <div className="timetable-stat-icon green">
            <Users size={22} />
          </div>
          <div>
            <span>Active Teachers</span>
            <h3>{teachers.length}</h3>
          </div>
        </div>

        <div className="timetable-stat-card">
          <div className="timetable-stat-icon purple">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Active Classes</span>
            <h3>{classes.length}</h3>
          </div>
        </div>

        <div className="timetable-stat-card">
          <div className="timetable-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Scheduled Days</span>
            <h3>
              {
                new Set(
                  timetableList.map((item) => item.dayOfWeek)
                ).size
              }
            </h3>
          </div>
        </div>
      </div>

      <div className="timetable-toolbar">
        <div className="timetable-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search class, subject, teacher or room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={classFilter}
          onChange={handleClassFilter}
        >
          <option value="">All Classes</option>
          {classes.map((item) => (
            <option key={item.classId} value={item.classId}>
              {item.className}
            </option>
          ))}
        </select>

        <select
          value={sectionFilter}
          onChange={(e) => setSectionFilter(e.target.value)}
          disabled={!classFilter}
        >
          <option value="">All Sections</option>
          {sections.map((item) => (
            <option
              key={item.sectionId}
              value={item.sectionId}
            >
              {item.sectionName}
            </option>
          ))}
        </select>

        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(e.target.value)}
        >
          <option value="">All Days</option>
          {days.map((day) => (
            <option key={day} value={day}>
              {day}
            </option>
          ))}
        </select>

        <button
          className="timetable-refresh-btn"
          onClick={loadInitialData}
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="timetable-table-card">
        <div className="timetable-table-heading">
          <h3>Class Timetable</h3>
          <span>{filteredTimetable.length} schedules</span>
        </div>

        {loading ? (
          <div className="timetable-empty">
            Loading timetable...
          </div>
        ) : (
          <div className="timetable-table-wrapper">
            <table className="timetable-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Day</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Room</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTimetable.length === 0 ? (
                  <tr>
                    <td
                      colSpan="10"
                      className="timetable-empty"
                    >
                      No timetable records found.
                    </td>
                  </tr>
                ) : (
                  filteredTimetable.map((item, index) => (
                    <tr key={item.timetableId}>
                      <td>{index + 1}</td>
                      <td>{getClassName(item)}</td>
                      <td>{getSectionName(item)}</td>
                      <td>
                        <span className="timetable-day">
                          {item.dayOfWeek}
                        </span>
                      </td>
                      <td>{getSubjectName(item)}</td>
                      <td>{getTeacherName(item)}</td>
                      <td>{formatTime(item.startTime)}</td>
                      <td>{formatTime(item.endTime)}</td>
                      <td>{item.roomNumber || "-"}</td>
                      <td>
                        <div className="timetable-actions">
                          <button
                            className="edit-action"
                            title="Edit"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete-action"
                            title="Delete"
                            onClick={() =>
                              handleDelete(item.timetableId)
                            }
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
        <div className="timetable-modal-overlay">
          <div className="timetable-modal">
            <div className="timetable-modal-header">
              <div>
                <h3>
                  {editingId
                    ? "Update Timetable"
                    : "Add Timetable"}
                </h3>
                <p>Enter class schedule details</p>
              </div>

              <button
                className="timetable-close-btn"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="timetable-alert error-alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="timetable-form-grid">
                <div className="timetable-form-group">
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

                <div className="timetable-form-group">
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

                <div className="timetable-form-group">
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

                <div className="timetable-form-group">
                  <label>Teacher *</label>
                  <select
                    name="teacherId"
                    value={form.teacherId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((item) => (
                      <option
                        key={item.teacherId}
                        value={item.teacherId}
                      >
                        {item.firstName} {item.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="timetable-form-group">
                  <label>Day *</label>
                  <select
                    name="dayOfWeek"
                    value={form.dayOfWeek}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Day</option>
                    {days.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="timetable-form-group">
                  <label>Room Number</label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={form.roomNumber}
                    onChange={handleChange}
                    placeholder="Example: Room 101"
                    maxLength="50"
                  />
                </div>

                <div className="timetable-form-group">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={form.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="timetable-form-group">
                  <label>End Time *</label>
                  <input
                    type="time"
                    name="endTime"
                    value={form.endTime}
                    min={form.startTime || undefined}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="timetable-form-actions">
                <button
                  type="button"
                  className="timetable-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="timetable-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Timetable"
                    : "Save Timetable"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimetableManagement;

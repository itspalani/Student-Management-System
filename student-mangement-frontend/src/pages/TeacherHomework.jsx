
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/teacher-homework.css";

const TeacherHomework = () => {
  const [homeworks, setHomeworks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [homeworkId, setHomeworkId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedDate, setAssignedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState("");
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHomeworks();
    loadClasses();
    loadSections();
    loadSubjects();
  }, []);

  const loadHomeworks = async () => {
    try {
      const response = await api.get("/homework/active");
      setHomeworks(response.data);
    } catch (err) {
      setError("Unable to load homework records");
    }
  };

  const loadClasses = async () => {
    try {
      const response = await api.get("/classes/active");
      setClasses(response.data);
    } catch (err) {
      setError("Unable to load classes");
    }
  };

  const loadSections = async () => {
    try {
      const response = await api.get("/sections/active");
      setSections(response.data);
    } catch (err) {
      setError("Unable to load sections");
    }
  };

  const loadSubjects = async () => {
    try {
      const response = await api.get("/subjects/active");
      setSubjects(response.data);
    } catch (err) {
      setError("Unable to load subjects");
    }
  };

  const resetForm = () => {
    setHomeworkId(null);
    setTitle("");
    setDescription("");
    setAssignedDate(new Date().toISOString().split("T")[0]);
    setDueDate("");
    setClassId("");
    setSectionId("");
    setSubjectId("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (new Date(dueDate) < new Date(assignedDate)) {
      setError("Due date cannot be before assigned date");
      return;
    }

    const homeworkData = {
      title,
      description,
      assignedDate,
      dueDate,
      classId: Number(classId),
      sectionId: Number(sectionId),
      subjectId: Number(subjectId),
    };

    try {
      setLoading(true);

      if (homeworkId) {
        await api.put(`/homework/${homeworkId}`, homeworkData);
        setMessage("Homework updated successfully!");
      } else {
        await api.post("/homework", homeworkData);
        setMessage("Homework added successfully!");
      }

      resetForm();
      loadHomeworks();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save homework"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (homework) => {
    setHomeworkId(homework.homeworkId);
    setTitle(homework.title || "");
    setDescription(homework.description || "");
    setAssignedDate(homework.assignedDate || "");
    setDueDate(homework.dueDate || "");
    setClassId(homework.schoolClass?.classId || "");
    setSectionId(homework.classSection?.sectionId || "");
    setSubjectId(homework.subject?.subjectId || "");

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this homework?"
    );

    if (!confirmDelete) return;

    setMessage("");
    setError("");

    try {
      await api.delete(`/homework/${id}`);
      setMessage("Homework deleted successfully!");
      loadHomeworks();

      if (homeworkId === id) {
        resetForm();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete homework"
      );
    }
  };

  const filteredSections = sections.filter(
    (section) =>
      String(section.schoolClass?.classId) === String(classId)
  );

  const filteredSubjects = subjects.filter(
    (subject) =>
      String(subject.schoolClass?.classId) === String(classId)
  );

  return (
    <div className="teacher-homework-page">

      <div className="teacher-homework-heading">
        <div>
          <h2>Homework Management</h2>
          <p>Create and manage student homework</p>
        </div>
      </div>

      {message && (
        <div className="teacher-homework-success">
          {message}
        </div>
      )}

      {error && (
        <div className="teacher-homework-error">
          {error}
        </div>
      )}

      <div className="teacher-homework-card">

        <h3>
          {homeworkId ? "Update Homework" : "Add New Homework"}
        </h3>

        <form onSubmit={handleSubmit}>

          <div className="teacher-homework-form-grid">

            <div className="teacher-homework-field">
              <label>Homework Title</label>
              <input
                type="text"
                placeholder="Enter homework title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="teacher-homework-field">
              <label>Select Class</label>
              <select
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setSectionId("");
                  setSubjectId("");
                }}
                required
              >
                <option value="">Select Class</option>
                {classes.map((item) => (
                  <option key={item.classId} value={item.classId}>
                    {item.className}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-homework-field">
              <label>Select Section</label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                required
                disabled={!classId}
              >
                <option value="">Select Section</option>
                {filteredSections.map((item) => (
                  <option
                    key={item.sectionId}
                    value={item.sectionId}
                  >
                    {item.sectionName}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-homework-field">
              <label>Select Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
                disabled={!classId}
              >
                <option value="">Select Subject</option>
                {filteredSubjects.map((item) => (
                  <option
                    key={item.subjectId}
                    value={item.subjectId}
                  >
                    {item.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-homework-field">
              <label>Assigned Date</label>
              <input
                type="date"
                value={assignedDate}
                onChange={(e) => setAssignedDate(e.target.value)}
                required
              />
            </div>

            <div className="teacher-homework-field">
              <label>Due Date</label>
              <input
                type="date"
                value={dueDate}
                min={assignedDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div className="teacher-homework-field teacher-homework-description">
              <label>Description</label>
              <textarea
                rows="4"
                placeholder="Enter homework instructions"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

          </div>

          <div className="teacher-homework-actions">
            <button
              type="submit"
              className="teacher-homework-submit"
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : homeworkId
                ? "Update Homework"
                : "Save Homework"}
            </button>

            {homeworkId && (
              <button
                type="button"
                className="teacher-homework-cancel"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      <div className="teacher-homework-card">

        <div className="teacher-homework-table-heading">
          <h3>Homework Records</h3>

          <button
            type="button"
            onClick={loadHomeworks}
          >
            Refresh
          </button>
        </div>

        <div className="teacher-homework-table-wrapper">

          <table className="teacher-homework-table">

            <thead>
              <tr>
                <th>Title</th>
                <th>Class</th>
                <th>Section</th>
                <th>Subject</th>
                <th>Assigned Date</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {homeworks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="teacher-homework-empty">
                    No homework records found
                  </td>
                </tr>
              ) : (
                homeworks.map((item) => (
                  <tr key={item.homeworkId}>
                    <td>{item.title}</td>
                    <td>{item.schoolClass?.className || "-"}</td>
                    <td>{item.classSection?.sectionName || "-"}</td>
                    <td>{item.subject?.subjectName || "-"}</td>
                    <td>{item.assignedDate}</td>
                    <td>{item.dueDate}</td>
                    <td>
                      <div className="teacher-homework-row-actions">
                        <button
                          type="button"
                          className="teacher-homework-edit"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="teacher-homework-delete"
                          onClick={() => handleDelete(item.homeworkId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>

        </div>
      </div>

    </div>
  );
};

export default TeacherHomework;

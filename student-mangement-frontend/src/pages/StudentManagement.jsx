
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Power,
  X,
  Users,
  RefreshCw,
  GraduationCap,
} from "lucide-react";
import api from "../services/api";
import "../styles/student-management.css";

const initialForm = {
  admissionNumber: "",
  firstName: "",
  lastName: "",
  gender: "",
  dateOfBirth: "",
  email: "",
  mobileNumber: "",
  bloodGroup: "",
  admissionDate: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  classId: "",
  sectionId: "",
  loginEmail: "",
  password: "",
};

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    setError("");

    try {
      const [studentResponse, classResponse] = await Promise.all([
        api.get("/students"),
        api.get("/classes/active"),
      ]);

      setStudents(Array.isArray(studentResponse.data) ? studentResponse.data : []);
      setClasses(Array.isArray(classResponse.data) ? classResponse.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadSections = async (classId) => {
    if (!classId) {
      setSections([]);
      return;
    }

    try {
      const response = await api.get(`/sections/class/${classId}`);
      const sectionList = Array.isArray(response.data) ? response.data : [];
      setSections(sectionList.filter((section) => section.status === "ACTIVE"));
    } catch (err) {
      setSections([]);
      setError(getErrorMessage(err));
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClassChange = async (event) => {
    const classId = event.target.value;

    setForm((previous) => ({
      ...previous,
      classId,
      sectionId: "",
    }));

    await loadSections(classId);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setSections([]);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = async (student) => {
    setEditingId(student.studentId);
    setError("");

    const classId = student.schoolClass?.classId || "";

    setForm({
      admissionNumber: student.admissionNumber || "",
      firstName: student.firstName || "",
      lastName: student.lastName || "",
      gender: student.gender || "",
      dateOfBirth: student.dateOfBirth || "",
      email: student.email || "",
      mobileNumber: student.mobileNumber || "",
      bloodGroup: student.bloodGroup || "",
      admissionDate: student.admissionDate || "",
      address: student.address || "",
      city: student.city || "",
      state: student.state || "",
      pincode: student.pincode || "",
      classId: String(classId),
      sectionId: String(student.classSection?.sectionId || ""),
      loginEmail: student.user?.email || "",
      password: "",
    });

    setModalOpen(true);

    if (classId) {
      try {
        const response = await api.get(`/sections/class/${classId}`);
        const sectionList = Array.isArray(response.data) ? response.data : [];
        setSections(sectionList.filter((section) => section.status === "ACTIVE"));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    } else {
      setSections([]);
    }
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingId(null);
    setForm(initialForm);
    setSections([]);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.classId || !form.sectionId) {
      setError("Please select both class and section.");
      return;
    }

    if (!editingId && !form.password.trim()) {
      setError("Student login password is required.");
      return;
    }

    if (form.password && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      admissionNumber: form.admissionNumber.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth || null,
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      bloodGroup: form.bloodGroup,
      admissionDate: form.admissionDate || null,
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      classId: Number(form.classId),
      sectionId: Number(form.sectionId),
      loginEmail: form.loginEmail.trim(),
    };

    // Password is required for creation.
    // During edit, send it only if the admin entered a new password.
    if (!editingId || form.password.trim()) {
      payload.password = form.password;
    }

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, payload);
        setSuccess("Student updated successfully.");
      } else {
        await api.post("/students", payload);
        setSuccess("Student added successfully.");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm(initialForm);
      setSections([]);
      await loadInitialData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (student) => {
    const currentlyActive = student.status === "ACTIVE";
    const action = currentlyActive ? "deactivate" : "activate";

    if (!window.confirm(`Are you sure you want to ${action} this student?`)) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/students/${student.studentId}/status`,
        null,
        { params: { active: !currentlyActive } }
      );

      setSuccess(
        currentlyActive
          ? "Student deactivated successfully."
          : "Student activated successfully."
      );

      await loadInitialData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (student) => {
    if (
      !window.confirm(
        `Are you sure you want to deactivate ${student.firstName} ${student.lastName || ""}?`
      )
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/students/${student.studentId}`);
      setSuccess("Student deactivated successfully.");
      await loadInitialData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const filteredStudents = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return students;

    return students.filter((student) => {
      const fullName = `${student.firstName || ""} ${student.lastName || ""}`.toLowerCase();

      return (
        fullName.includes(value) ||
        String(student.admissionNumber || "").toLowerCase().includes(value) ||
        String(student.email || "").toLowerCase().includes(value) ||
        String(student.mobileNumber || "").includes(value) ||
        String(student.schoolClass?.className || "").toLowerCase().includes(value)
      );
    });
  }, [students, search]);

  const activeCount = students.filter(
    (student) => student.status === "ACTIVE"
  ).length;

  const inactiveCount = students.filter(
    (student) => student.status !== "ACTIVE"
  ).length;

  return (
    <div className="student-page">
      <div className="student-page-header">
        <div>
          <span className="student-eyebrow">ADMINISTRATION</span>
          <h1>Student Management</h1>
          <p>Manage student records, class details and login accounts.</p>
        </div>

        <button className="student-primary-btn" onClick={openAddModal}>
          <Plus size={19} />
          Add Student
        </button>
      </div>

      {error && !modalOpen && (
        <div className="student-alert student-alert-error">
          {error}
          <button onClick={() => setError("")} aria-label="Close error">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="student-alert student-alert-success">
          {success}
          <button onClick={() => setSuccess("")} aria-label="Close message">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="student-stats">
        <div className="student-stat-card">
          <div className="student-stat-icon stat-blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <strong>{students.length}</strong>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon stat-green">
            <GraduationCap size={22} />
          </div>
          <div>
            <span>Active Students</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon stat-orange">
            <Users size={22} />
          </div>
          <div>
            <span>Inactive Students</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>
      </div>

      <div className="student-content-card">
        <div className="student-toolbar">
          <div>
            <h2>All Students</h2>
            <p>Student records available in the system</p>
          </div>

          <div className="student-toolbar-actions">
            <div className="student-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <button
              className="student-refresh-btn"
              onClick={loadInitialData}
              title="Refresh students"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="student-loading">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="student-empty">
            <Users size={38} />
            <h3>No students found</h3>
            <p>
              {search
                ? "Try another search keyword."
                : "Click Add Student to create your first student."}
            </p>
          </div>
        ) : (
          <div className="student-table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Admission No.</th>
                  <th>Student Name</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Mobile</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.studentId}>
                    <td className="student-admission">
                      {student.admissionNumber}
                    </td>

                    <td>
                      <div className="student-name-cell">
                        <div className="student-avatar">
                          {(student.firstName || "S").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong>
                            {student.firstName} {student.lastName || ""}
                          </strong>
                          <small>{student.email || "No email"}</small>
                        </div>
                      </div>
                    </td>

                    <td>{student.schoolClass?.className || "-"}</td>
                    <td>{student.classSection?.sectionName || "-"}</td>
                    <td>{student.mobileNumber || "-"}</td>

                    <td>
                      <span
                        className={`student-status ${
                          student.status === "ACTIVE" ? "status-active" : "status-inactive"
                        }`}
                      >
                        {student.status || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <div className="student-actions">
                        <button
                          className="student-action-btn edit-action"
                          title="Edit student"
                          onClick={() => openEditModal(student)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="student-action-btn status-action"
                          title={
                            student.status === "ACTIVE"
                              ? "Deactivate student"
                              : "Activate student"
                          }
                          onClick={() => handleStatusChange(student)}
                        >
                          <Power size={17} />
                        </button>

                        <button
                          className="student-action-btn delete-action"
                          title="Soft delete student"
                          onClick={() => handleDelete(student)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="student-table-footer">
          Showing {filteredStudents.length} of {students.length} students
        </div>
      </div>

      {modalOpen && (
        <div className="student-modal-overlay" onClick={closeModal}>
          <div
            className="student-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="student-modal-header">
              <div>
                <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>
                <p>
                  {editingId
                    ? "Update student information."
                    : "Enter the student details below."}
                </p>
              </div>

              <button
                className="student-close-btn"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            {error && (
              <div className="student-alert student-alert-error">
                {error}
                <button onClick={() => setError("")}>
                  <X size={17} />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="student-form-section">
                <h3>Personal Information</h3>

                <div className="student-form-grid">
                  <label>
                    Admission Number *
                    <input
                      name="admissionNumber"
                      value={form.admissionNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </label>

                  <label>
                    First Name *
                    <input
                      name="firstName"
                      value={form.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </label>

                  <label>
                    Last Name
                    <input
                      name="lastName"
                      value={form.lastName}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    Gender *
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>

                  <label>
                    Date of Birth
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={form.dateOfBirth}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    Admission Date
                    <input
                      type="date"
                      name="admissionDate"
                      value={form.admissionDate}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    Blood Group
                    <select
                      name="bloodGroup"
                      value={form.bloodGroup}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Blood Group</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                        (group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label>
                    Email
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    Mobile Number
                    <input
                      name="mobileNumber"
                      value={form.mobileNumber}
                      onChange={handleInputChange}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      title="Enter a 10-digit mobile number"
                    />
                  </label>
                </div>
              </div>

              <div className="student-form-section">
                <h3>Class Information</h3>

                <div className="student-form-grid">
                  <label>
                    Class *
                    <select
                      name="classId"
                      value={form.classId}
                      onChange={handleClassChange}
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
                  </label>

                  <label>
                    Section *
                    <select
                      name="sectionId"
                      value={form.sectionId}
                      onChange={handleInputChange}
                      required
                      disabled={!form.classId}
                    >
                      <option value="">Select Section</option>
                      {sections.map((section) => (
                        <option
                          key={section.sectionId}
                          value={section.sectionId}
                        >
                          {section.sectionName}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              <div className="student-form-section">
                <h3>Address Information</h3>

                <div className="student-form-grid">
                  <label className="student-full-width">
                    Address
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleInputChange}
                      rows={2}
                    />
                  </label>

                  <label>
                    City
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    State
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleInputChange}
                    />
                  </label>

                  <label>
                    Pincode
                    <input
                      name="pincode"
                      value={form.pincode}
                      onChange={handleInputChange}
                      maxLength={6}
                    />
                  </label>
                </div>
              </div>

              <div className="student-form-section">
                <h3>Student Login Account</h3>

                <div className="student-form-grid">
                  <label className="student-full-width">
                    Login Email *
                    <input
                      type="email"
                      name="loginEmail"
                      value={form.loginEmail}
                      onChange={handleInputChange}
                      required
                    />
                  </label>

                  <label className="student-full-width">
                    {editingId
                      ? "New Password (leave blank to keep current password)"
                      : "Password *"}
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleInputChange}
                      minLength={8}
                      required={!editingId}
                      autoComplete="new-password"
                    />
                  </label>
                </div>
              </div>

              <div className="student-modal-footer">
                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Student"
                    : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentManagement;

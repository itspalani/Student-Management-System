
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  UserCheck,
  UserX,
  GraduationCap,
} from "lucide-react";
import "../styles/teacher-management.css";

const API_URL = "http://localhost:8080/api/teachers";

const emptyForm = {
  employeeNumber: "",
  firstName: "",
  lastName: "",
  gender: "MALE",
  dateOfBirth: "",
  email: "",
  mobileNumber: "",
  qualification: "",
  specialization: "",
  joiningDate: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  loginEmail: "",
  password: "",
};

function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // JWT token attached to every request
  const api = axios.create({
    baseURL: API_URL,
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  const loadTeachers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("");
      setTeachers(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teachers. Please check your login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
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
    setError("");
    setShowForm(true);
  };

  const openEditForm = (teacher) => {
    setEditingId(teacher.teacherId);

    setForm({
      employeeNumber: teacher.employeeNumber || "",
      firstName: teacher.firstName || "",
      lastName: teacher.lastName || "",
      gender: teacher.gender || "MALE",
      dateOfBirth: teacher.dateOfBirth || "",
      email: teacher.email || "",
      mobileNumber: teacher.mobileNumber || "",
      qualification: teacher.qualification || "",
      specialization: teacher.specialization || "",
      joiningDate: teacher.joiningDate || "",
      address: teacher.address || "",
      city: teacher.city || "",
      state: teacher.state || "",
      pincode: teacher.pincode || "",
      loginEmail: teacher.loginEmail || "",
      password: "",
    });

    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.employeeNumber.trim() || !form.firstName.trim()) {
      setError("Employee Number and First Name are required.");
      return;
    }

    if (!form.loginEmail.trim()) {
      setError("Teacher Login Email is required.");
      return;
    }

    if (!editingId && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      form.password &&
      form.password.length < 8
    ) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      form.mobileNumber &&
      !/^[0-9]{10}$/.test(form.mobileNumber)
    ) {
      setError("Mobile number must contain exactly 10 digits.");
      return;
    }

    try {
      setLoading(true);

      if (editingId) {
        await api.put(`/${editingId}`, form);
        alert("Teacher updated successfully!");
      } else {
        await api.post("", form);
        alert("Teacher added successfully!");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadTeachers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please check the entered details."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (teacher) => {
    const active = teacher.employmentStatus !== "ACTIVE";

    const message = active
      ? "Do you want to activate this teacher?"
      : "Do you want to deactivate this teacher?";

    if (!window.confirm(message)) return;

    try {
      await api.patch(
        `/${teacher.teacherId}/status`,
        null,
        { params: { active } }
      );

      alert(
        active
          ? "Teacher activated successfully!"
          : "Teacher deactivated successfully!"
      );

      loadTeachers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update teacher status."
      );
    }
  };

  const deleteTeacher = async (teacher) => {
    if (
      !window.confirm(
        `Are you sure you want to delete ${teacher.firstName}?`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/${teacher.teacherId}`);
      alert("Teacher deleted successfully!");
      loadTeachers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete teacher."
      );
    }
  };

  const filteredTeachers = teachers.filter((teacher) => {
    const searchText = search.toLowerCase();

    return (
      `${teacher.firstName || ""} ${teacher.lastName || ""}`
        .toLowerCase()
        .includes(searchText) ||
      (teacher.employeeNumber || "")
        .toLowerCase()
        .includes(searchText) ||
      (teacher.loginEmail || "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  const activeCount = teachers.filter(
    (teacher) => teacher.employmentStatus === "ACTIVE"
  ).length;

  const inactiveCount = teachers.length - activeCount;

  return (
    <div className="teacher-page">

      <div className="teacher-page-header">
        <div>
          <h1>Teacher Management</h1>
          <p>Manage teacher details and login accounts</p>
        </div>

        <button
          className="teacher-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Teacher
        </button>
      </div>

      <div className="teacher-stats">

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon total">
            <Users size={22} />
          </div>
          <div>
            <p>Total Teachers</p>
            <h2>{teachers.length}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon active">
            <UserCheck size={22} />
          </div>
          <div>
            <p>Active Teachers</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon inactive">
            <UserX size={22} />
          </div>
          <div>
            <p>Inactive Teachers</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      <div className="teacher-content">

        <div className="teacher-toolbar">
          <div>
            <h2>All Teachers</h2>
            <p>View and manage your school teachers</p>
          </div>

          <div className="teacher-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search teachers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error && !showForm && (
          <div className="teacher-error">{error}</div>
        )}

        {loading && (
          <p className="teacher-loading">Loading...</p>
        )}

        <div className="teacher-table-wrapper">
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Employee No.</th>
                <th>Qualification</th>
                <th>Specialization</th>
                <th>Mobile</th>
                <th>Login Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading && filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan="8" className="teacher-empty">
                    <GraduationCap size={35} />
                    <p>No teachers found</p>
                  </td>
                </tr>
              )}

              {filteredTeachers.map((teacher) => (
                <tr key={teacher.teacherId}>
                  <td>
                    <div className="teacher-name">
                      <div className="teacher-avatar">
                        {(teacher.firstName || "T")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {teacher.firstName} {teacher.lastName}
                        </strong>
                        <small>{teacher.email || "-"}</small>
                      </div>
                    </div>
                  </td>

                  <td>{teacher.employeeNumber}</td>
                  <td>{teacher.qualification || "-"}</td>
                  <td>{teacher.specialization || "-"}</td>
                  <td>{teacher.mobileNumber || "-"}</td>
                  <td>{teacher.loginEmail}</td>

                  <td>
                    <span
                      className={
                        teacher.employmentStatus === "ACTIVE"
                          ? "teacher-status active"
                          : "teacher-status inactive"
                      }
                    >
                      {teacher.employmentStatus}
                    </span>
                  </td>

                  <td>
                    <div className="teacher-actions">
                      <button
                        className="teacher-action edit"
                        title="Edit"
                        onClick={() => openEditForm(teacher)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="teacher-action status"
                        title="Change status"
                        onClick={() => toggleStatus(teacher)}
                      >
                        {teacher.employmentStatus === "ACTIVE"
                          ? <UserX size={16} />
                          : <UserCheck size={16} />}
                      </button>

                      <button
                        className="teacher-action delete"
                        title="Delete"
                        onClick={() => deleteTeacher(teacher)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {showForm && (
        <div className="teacher-modal-overlay">
          <div className="teacher-modal">

            <div className="teacher-modal-header">
              <div>
                <h2>
                  {editingId ? "Update Teacher" : "Add New Teacher"}
                </h2>
                <p>Enter teacher information below</p>
              </div>

              <button
                className="teacher-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={22} />
              </button>
            </div>

            {error && (
              <div className="teacher-error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

              <h3>Personal Information</h3>

              <div className="teacher-form-grid">

                <div className="teacher-field">
                  <label>Employee Number *</label>
                  <input
                    name="employeeNumber"
                    value={form.employeeNumber}
                    onChange={handleChange}
                    placeholder="EMP001"
                    required
                  />
                </div>

                <div className="teacher-field">
                  <label>First Name *</label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    required
                  />
                </div>

                <div className="teacher-field">
                  <label>Last Name</label>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                  />
                </div>

                <div className="teacher-field">
                  <label>Gender *</label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="teacher-field">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>

                <div className="teacher-field">
                  <label>Personal Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="teacher@example.com"
                  />
                </div>

                <div className="teacher-field">
                  <label>Mobile Number</label>
                  <input
                    name="mobileNumber"
                    value={form.mobileNumber}
                    onChange={handleChange}
                    placeholder="10 digit mobile number"
                    maxLength="10"
                  />
                </div>

                <div className="teacher-field">
                  <label>Qualification</label>
                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="B.Ed, M.Sc..."
                  />
                </div>

                <div className="teacher-field">
                  <label>Specialization</label>
                  <input
                    name="specialization"
                    value={form.specialization}
                    onChange={handleChange}
                    placeholder="Mathematics, Science..."
                  />
                </div>

                <div className="teacher-field">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={form.joiningDate}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <h3>Address Information</h3>

              <div className="teacher-form-grid">

                <div className="teacher-field full">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter address"
                    rows="2"
                  />
                </div>

                <div className="teacher-field">
                  <label>City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="teacher-field">
                  <label>State</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                  />
                </div>

                <div className="teacher-field">
                  <label>Pincode</label>
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    maxLength="6"
                  />
                </div>

              </div>

              <h3>Teacher Login Account</h3>

              <div className="teacher-form-grid">

                <div className="teacher-field">
                  <label>Login Email *</label>
                  <input
                    type="email"
                    name="loginEmail"
                    value={form.loginEmail}
                    onChange={handleChange}
                    placeholder="teacher@school.com"
                    required
                  />
                </div>

                <div className="teacher-field">
                  <label>
                    Password {editingId ? "(Leave blank to keep current)" : "*"}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder={
                      editingId
                        ? "Enter new password if changing"
                        : "Minimum 8 characters"
                    }
                    required={!editingId}
                    minLength="8"
                  />
                </div>

              </div>

              <div className="teacher-form-buttons">
                <button
                  type="button"
                  className="teacher-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="teacher-save-btn"
                  disabled={loading}
                >
                  {loading
                    ? "Please wait..."
                    : editingId
                      ? "Update Teacher"
                      : "Save Teacher"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default TeacherManagement;

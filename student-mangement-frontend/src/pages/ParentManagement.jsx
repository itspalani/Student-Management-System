
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  Users,
  RefreshCw,
  Eye,
  UserCheck,
  UserX,
} from "lucide-react";
import "../styles/parent-management.css";

const API_URL = "http://localhost:8080/api/parents";

const emptyForm = {
  firstName: "",
  lastName: "",
  relationship: "",
  email: "",
  mobileNumber: "",
  occupation: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  studentIds: "",
  loginEmail: "",
  password: "",
};

function ParentManagement() {
  const [parents, setParents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const getParentId = (parent) =>
    parent.parentId ?? parent.id;

  const getParentName = (parent) =>
    `${parent.firstName || ""} ${parent.lastName || ""}`.trim();

  const getStatus = (parent) =>
    String(
      parent.parentStatus || parent.status || "ACTIVE"
    ).toUpperCase();

  const loadParents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL, {
        headers: getHeaders(),
      });

      const data = response.data;

      setParents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Parent loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load parent details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParents();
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

  const openEditForm = (parent) => {
    setEditingId(getParentId(parent));

    const studentIds = Array.isArray(parent.studentIds)
      ? parent.studentIds
      : Array.isArray(parent.students)
      ? parent.students.map(
          (student) => student.studentId ?? student.id
        )
      : [];

    setForm({
      firstName: parent.firstName || "",
      lastName: parent.lastName || "",
      relationship: parent.relationship || "",
      email: parent.email || "",
      mobileNumber: parent.mobileNumber || "",
      occupation: parent.occupation || "",
      address: parent.address || "",
      city: parent.city || "",
      state: parent.state || "",
      pincode: parent.pincode || "",
      studentIds: studentIds.join(", "),
      loginEmail: parent.loginEmail || "",
      password: "",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const ids = form.studentIds
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)
        .map(Number);

      if (ids.some((id) => !Number.isInteger(id) || id <= 0)) {
        setError("Enter valid Student IDs separated by commas.");
        setSaving(false);
        return;
      }

      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        relationship: form.relationship,
        email: form.email.trim(),
        mobileNumber: form.mobileNumber.trim(),
        occupation: form.occupation.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        studentIds: ids,
        loginEmail: form.loginEmail.trim(),
      };

      if (form.password.trim()) {
        payload.password = form.password;
      }

      if (!editingId && !form.password.trim()) {
        setError("Please enter a password for the parent login account.");
        setSaving(false);
        return;
      }

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Parent details updated successfully.");
      } else {
        await axios.post(
          API_URL,
          payload,
          { headers: getHeaders() }
        );

        setMessage("Parent added successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadParents();
    } catch (err) {
      console.error("Parent save error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save parent details. Please check the entered values."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (parent) => {
    const id = getParentId(parent);

    if (!window.confirm(`Delete ${getParentName(parent)}?`)) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await axios.delete(`${API_URL}/${id}`, {
        headers: getHeaders(),
      });

      setMessage("Parent deleted successfully.");
      await loadParents();
    } catch (err) {
      console.error("Parent delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete parent."
      );
    }
  };

  const handleStatus = async (parent) => {
    const id = getParentId(parent);
    const currentlyActive = getStatus(parent) === "ACTIVE";
    const nextStatus = !currentlyActive;

    try {
      setError("");
      setMessage("");

      await axios.patch(
        `${API_URL}/${id}/status`,
        null,
        {
          params: { active: nextStatus },
          headers: getHeaders(),
        }
      );

      setMessage(
        nextStatus
          ? "Parent activated successfully."
          : "Parent deactivated successfully."
      );

      await loadParents();
    } catch (err) {
      console.error("Parent status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update parent status."
      );
    }
  };

  const filteredParents = parents.filter((parent) => {
    const searchValue = search.toLowerCase();

    return (
      getParentName(parent).toLowerCase().includes(searchValue) ||
      (parent.email || "").toLowerCase().includes(searchValue) ||
      (parent.mobileNumber || "").includes(searchValue) ||
      (parent.relationship || "").toLowerCase().includes(searchValue)
    );
  });

  return (
    <div className="parent-page">

      <div className="parent-header">
        <div>
          <h2>Parent Management</h2>
          <p>Manage parent details and student relationships</p>
        </div>

        <button className="parent-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Parent
        </button>
      </div>

      {message && (
        <div className="parent-message success">
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="parent-message error">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="parent-summary">
        <div className="parent-summary-icon">
          <Users size={25} />
        </div>

        <div>
          <p>Total Parents</p>
          <h3>{parents.length}</h3>
        </div>
      </div>

      <div className="parent-toolbar">
        <div className="parent-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          className="parent-refresh-btn"
          onClick={loadParents}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="parent-table-container">
        <table className="parent-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Parent Name</th>
              <th>Relationship</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="parent-empty">
                  Loading parents...
                </td>
              </tr>
            ) : filteredParents.length === 0 ? (
              <tr>
                <td colSpan="7" className="parent-empty">
                  No parent records found.
                </td>
              </tr>
            ) : (
              filteredParents.map((parent) => {
                const active = getStatus(parent) === "ACTIVE";

                return (
                  <tr key={getParentId(parent)}>
                    <td>#{getParentId(parent)}</td>

                    <td className="parent-name-cell">
                      {getParentName(parent)}
                    </td>

                    <td>{parent.relationship || "-"}</td>
                    <td>{parent.email || "-"}</td>
                    <td>{parent.mobileNumber || "-"}</td>

                    <td>
                      <span
                        className={`parent-status ${
                          active ? "active" : "inactive"
                        }`}
                      >
                        {active ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>

                    <td>
                      <div className="parent-actions">
                        <button
                          className="view-action"
                          title="View"
                          onClick={() => setSelectedParent(parent)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          className="edit-action"
                          title="Edit"
                          onClick={() => openEditForm(parent)}
                        >
                          <Edit size={17} />
                        </button>

                        <button
                          className="status-action"
                          title={active ? "Deactivate" : "Activate"}
                          onClick={() => handleStatus(parent)}
                        >
                          {active ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>

                        <button
                          className="delete-action"
                          title="Delete"
                          onClick={() => handleDelete(parent)}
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
        <div className="parent-modal-overlay">
          <div className="parent-modal">
            <div className="parent-modal-header">
              <div>
                <h3>
                  {editingId ? "Edit Parent" : "Add New Parent"}
                </h3>
                <p>Enter parent information below</p>
              </div>

              <button
                className="parent-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="parent-form-grid">

                <div className="parent-form-group">
                  <label>First Name *</label>
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="parent-form-group">
                  <label>Last Name *</label>
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="parent-form-group">
                  <label>Relationship *</label>
                  <select
                    name="relationship"
                    value={form.relationship}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Relationship</option>
                    <option value="FATHER">Father</option>
                    <option value="MOTHER">Mother</option>
                    <option value="GUARDIAN">Guardian</option>
                  </select>
                </div>

                <div className="parent-form-group">
                  <label>Mobile Number *</label>
                  <input
                    name="mobileNumber"
                    value={form.mobileNumber}
                    onChange={handleChange}
                    maxLength="10"
                    pattern="[0-9]{10}"
                    placeholder="10 digit mobile number"
                    required
                  />
                </div>

                <div className="parent-form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="parent-form-group">
                  <label>Occupation</label>
                  <input
                    name="occupation"
                    value={form.occupation}
                    onChange={handleChange}
                  />
                </div>

                <div className="parent-form-group full-width">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows="2"
                  />
                </div>

                <div className="parent-form-group">
                  <label>City</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                  />
                </div>

                <div className="parent-form-group">
                  <label>State</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                  />
                </div>

                <div className="parent-form-group">
                  <label>Pincode</label>
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    maxLength="6"
                  />
                </div>

                <div className="parent-form-group full-width">
                  <label>Student IDs *</label>
                  <input
                    name="studentIds"
                    value={form.studentIds}
                    onChange={handleChange}
                    placeholder="Example: 1, 2"
                    required
                  />
                  <small>
                    Enter existing Student IDs separated by commas.
                  </small>
                </div>

                <div className="parent-form-group">
                  <label>Parent Login Email *</label>
                  <input
                    type="email"
                    name="loginEmail"
                    value={form.loginEmail}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="parent-form-group">
                  <label>
                    Password {editingId ? "(Leave blank to keep current)" : "*"}
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required={!editingId}
                    minLength="6"
                    placeholder={
                      editingId ? "Enter new password if changing" : "Create password"
                    }
                  />
                </div>

              </div>

              <div className="parent-form-buttons">
                <button
                  type="button"
                  className="parent-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="parent-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Parent"
                    : "Save Parent"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedParent && (
        <div className="parent-modal-overlay">
          <div className="parent-view-modal">
            <div className="parent-modal-header">
              <div>
                <h3>Parent Details</h3>
                <p>Parent ID: #{getParentId(selectedParent)}</p>
              </div>

              <button
                className="parent-close-btn"
                onClick={() => setSelectedParent(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="parent-details-grid">
              <p><strong>Name:</strong> {getParentName(selectedParent)}</p>
              <p><strong>Relationship:</strong> {selectedParent.relationship || "-"}</p>
              <p><strong>Email:</strong> {selectedParent.email || "-"}</p>
              <p><strong>Mobile:</strong> {selectedParent.mobileNumber || "-"}</p>
              <p><strong>Occupation:</strong> {selectedParent.occupation || "-"}</p>
              <p><strong>City:</strong> {selectedParent.city || "-"}</p>
              <p><strong>State:</strong> {selectedParent.state || "-"}</p>
              <p><strong>Pincode:</strong> {selectedParent.pincode || "-"}</p>
              <p className="full-width">
                <strong>Address:</strong> {selectedParent.address || "-"}
              </p>
              <p className="full-width">
                <strong>Student IDs:</strong>{" "}
                {Array.isArray(selectedParent.studentIds)
                  ? selectedParent.studentIds.join(", ")
                  : Array.isArray(selectedParent.students)
                  ? selectedParent.students
                      .map((student) => student.studentId ?? student.id)
                      .join(", ")
                  : "-"}
              </p>
              <p>
                <strong>Status:</strong> {getStatus(selectedParent)}
              </p>
            </div>

            <button
              className="parent-save-btn parent-view-close"
              onClick={() => setSelectedParent(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default ParentManagement;

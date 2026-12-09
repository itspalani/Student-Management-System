
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/teacher-attendance.css";

const TeacherAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [status, setStatus] = useState("PRESENT");
  const [remarks, setRemarks] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadStudents();
    loadAttendance();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await api.get("/students/active");
      setStudents(response.data);
    } catch (err) {
      setError("Unable to load students");
    }
  };

  const loadAttendance = async () => {
    try {
      const response = await api.get("/attendance");
      setAttendance(response.data);
    } catch (err) {
      setError("Unable to load attendance");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!studentId) {
      setError("Please select a student");
      return;
    }

    try {
      setLoading(true);

      const attendanceData = {
        studentId: Number(studentId),
        attendanceDate,
        status,
        remarks,
      };

      await api.post("/attendance", attendanceData);

      setMessage("Attendance added successfully!");

      setStudentId("");
      setStatus("PRESENT");
      setRemarks("");

      loadAttendance();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save attendance"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="teacher-attendance-page">

      <div className="teacher-attendance-heading">
        <div>
          <h2>Attendance Management</h2>
          <p>Mark and view student attendance</p>
        </div>
      </div>

      {message && (
        <div className="teacher-attendance-success">
          {message}
        </div>
      )}

      {error && (
        <div className="teacher-attendance-error">
          {error}
        </div>
      )}

      <div className="teacher-attendance-card">

        <h3>Mark Student Attendance</h3>

        <form onSubmit={handleSubmit}>

          <div className="teacher-attendance-form-grid">

            <div className="teacher-attendance-field">
              <label>Select Student</label>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              >
                <option value="">Select Student</option>

                {students.map((student) => (
                  <option
                    key={student.studentId}
                    value={student.studentId}
                  >
                    {student.firstName} {student.lastName}
                    {" - "}
                    {student.admissionNumber}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-attendance-field">
              <label>Attendance Date</label>

              <input
                type="date"
                value={attendanceDate}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) =>
                  setAttendanceDate(e.target.value)
                }
                required
              />
            </div>

            <div className="teacher-attendance-field">
              <label>Attendance Status</label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
                <option value="LATE">Late</option>
                <option value="HALF_DAY">Half Day</option>
                <option value="LEAVE">Leave</option>
              </select>
            </div>

            <div className="teacher-attendance-field">
              <label>Remarks</label>

              <input
                type="text"
                placeholder="Enter remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

          </div>

          <button
            type="submit"
            className="teacher-attendance-submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Attendance"}
          </button>

        </form>
      </div>

      <div className="teacher-attendance-card">

        <div className="teacher-attendance-table-heading">
          <h3>Attendance Records</h3>
          <button onClick={loadAttendance}>
            Refresh
          </button>
        </div>

        <div className="teacher-attendance-table-wrapper">

          <table className="teacher-attendance-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Admission No</th>
                <th>Date</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>

            <tbody>

              {attendance.length === 0 ? (
                <tr>
                  <td colSpan="5" className="teacher-attendance-empty">
                    No attendance records found
                  </td>
                </tr>
              ) : (
                attendance.map((item) => (
                  <tr key={item.attendanceId}>
                    <td>
                      {item.student?.firstName || "Student"}
                      {" "}
                      {item.student?.lastName || ""}
                    </td>

                    <td>
                      {item.student?.admissionNumber || "-"}
                    </td>

                    <td>{item.attendanceDate}</td>

                    <td>
                      <span
                        className={`teacher-attendance-status ${String(item.status).toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>{item.remarks || "-"}</td>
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

export default TeacherAttendance;

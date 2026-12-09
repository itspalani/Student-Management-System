
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import api from "../services/api";
import "../styles/module.css";

const moduleConfig = {
  students: { title: "Student Management", endpoint: "/students" },
  teachers: { title: "Teacher Management", endpoint: "/teachers" },
  parents: { title: "Parent Management", endpoint: "/parents" },
  classes: { title: "Class Management", endpoint: "/classes" },
  sections: { title: "Section Management", endpoint: "/sections" },
  subjects: { title: "Subject Management", endpoint: "/subjects" },
  attendance: { title: "Attendance Management", endpoint: "/attendance" },
  exams: { title: "Exam Management", endpoint: "/exams" },
  "exam-marks": { title: "Exam Marks", endpoint: "/exam-marks" },
  homework: { title: "Homework Management", endpoint: "/homework" },
  timetables: { title: "Timetable Management", endpoint: "/timetables" },
  users: { title: "User Management", endpoint: "/admin/users" },
};

const AdminModule = () => {
  const location = useLocation();
  const moduleName = location.pathname.split("/").filter(Boolean).pop();
  const config = moduleConfig[moduleName];

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecords = async () => {
    if (!config) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.get(config.endpoint);
      setRecords(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load records. Please check the backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [moduleName]);

  if (!config) {
    return <div className="module-error">Module not found.</div>;
  }

  const columns = records.length
    ? Object.keys(records[0]).filter(
        (key) => typeof records[0][key] !== "object"
      )
    : [];

  return (
    <div className="module-page">
      <div className="module-header">
        <div>
          <span className="module-eyebrow">ADMINISTRATION</span>
          <h1>{config.title}</h1>
          <p>View and manage school records.</p>
        </div>

        <button
          className="refresh-button"
          onClick={loadRecords}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="module-table-card">
        <div className="module-table-heading">
          <div>
            <h3>{config.title}</h3>
            <span>{records.length} records found</span>
          </div>
        </div>

        {loading ? (
          <div className="module-message">Loading records...</div>
        ) : error ? (
          <div className="module-message error">{error}</div>
        ) : records.length === 0 ? (
          <div className="module-message">
            No records available.
          </div>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>
                      {column.replace(/([A-Z])/g, " $1")}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {records.map((record, index) => (
                  <tr key={record.id || record.studentId ||
                    record.teacherId || record.parentId ||
                    record.classId || record.sectionId ||
                    record.subjectId || record.examId ||
                    record.attendanceId || record.homeworkId ||
                    record.timetableId || record.userId || index}>
                    {columns.map((column) => (
                      <td key={column}>
                        {String(record[column] ?? "-")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminModule;

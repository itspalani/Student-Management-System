
import { useEffect, useState } from "react";

import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  RefreshCw,
  UserRound,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "../styles/portal-dashboard.css";

const getId = (item, ...keys) => {
  for (const key of keys) {
    if (item?.[key] != null) {
      return item[key];
    }
  }

  return null;
};

const StudentDashboard = () => {

  const { user, logout } = useAuth();

  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [homework, setHomework] = useState([]);
  const [exams, setExams] = useState([]);
  const [timetable, setTimetable] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load Student Dashboard
  const loadDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      // Get student profile using logged-in user ID
      const profileResponse = await api.get(
        `/students/user/${user.userId}`
      );

      const profile = profileResponse.data;

      setStudent(profile);

      const studentId = getId(profile, "studentId", "id");
      const classId = getId(profile.schoolClass, "classId");
      const sectionId = getId(profile.classSection, "sectionId");

      // Load dashboard details
      const requests = await Promise.allSettled([

        api.get(`/attendance/student/${studentId}`),

        api.get(`/exam-marks/student/${studentId}`),

        sectionId
          ? api.get(`/homework/section/${sectionId}`)
          : Promise.resolve({ data: [] }),

        classId
          ? api.get(`/exams/class/${classId}`)
          : Promise.resolve({ data: [] }),

        sectionId
          ? api.get(`/timetables/section/${sectionId}`)
          : Promise.resolve({ data: [] })

      ]);

      const setters = [
        setAttendance,
        setMarks,
        setHomework,
        setExams,
        setTimetable
      ];

      requests.forEach((result, index) => {

        if (result.status === "fulfilled") {
          setters[index](result.value.data || []);
        } else {
          setters[index]([]);
        }

      });

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load student details. Please check the backend API."
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    if (user?.userId) {
      loadDashboard();
    }

  }, [user?.userId]);

  // Attendance Percentage
  const presentCount = attendance.filter(
    (a) => String(a.status).toUpperCase() === "PRESENT"
  ).length;

  const attendancePercent = attendance.length
    ? Math.round((presentCount / attendance.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="portal-loading">
        Loading student dashboard...
      </div>
    );
  }

  return (

    <div className="portal-dashboard">

      {/* Welcome Section */}
      <div className="portal-welcome">

        <div>

          <span className="portal-eyebrow">
            STUDENT OVERVIEW
          </span>

          <h1>
            Welcome, {student?.firstName || user?.email || "Student"}!
          </h1>

          <p>
            Here is your academic information and daily learning activity.
          </p>

        </div>

        <div className="student-dashboard-actions">

          <button
            className="portal-refresh"
            onClick={loadDashboard}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="student-logout-btn"
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="portal-error">
          {error}
        </div>
      )}

      {/* Dashboard Cards */}
      <div className="portal-stat-grid">

        <Stat
          icon={<CalendarCheck />}
          label="Attendance"
          value={`${attendancePercent}%`}
          tone="blue"
        />

        <Stat
          icon={<ClipboardList />}
          label="Exam Records"
          value={marks.length}
          tone="green"
        />

        <Stat
          icon={<BookOpen />}
          label="Homework"
          value={homework.length}
          tone="purple"
        />

        <Stat
          icon={<CalendarDays />}
          label="Upcoming / Total Exams"
          value={exams.length}
          tone="orange"
        />

      </div>

      {/* Student Profile */}
      <section className="portal-panel">

        <PanelTitle
          icon={<UserRound size={19} />}
          title="My Profile"
        />

        <div className="portal-profile-grid">

          <Info
            label="Admission Number"
            value={student?.admissionNumber}
          />

          <Info
            label="Student Name"
            value={`${student?.firstName || ""} ${student?.lastName || ""}`.trim()}
          />

          <Info
            label="Class"
            value={student?.schoolClass?.className}
          />

          <Info
            label="Section"
            value={student?.classSection?.sectionName}
          />

          <Info
            label="Email"
            value={student?.email || student?.user?.email}
          />

          <Info
            label="Status"
            value={student?.status}
          />

        </div>

      </section>

      {/* Attendance and Exam Marks */}
      <div className="portal-two-columns">

        <section className="portal-panel">

          <PanelTitle
            icon={<CalendarCheck size={19} />}
            title="Attendance"
          />

          <DataTable
            headers={["Date", "Status", "Remarks"]}
            rows={attendance.map((a) => [
              a.attendanceDate,
              a.status,
              a.remarks || "-"
            ])}
            empty="No attendance records found."
          />

        </section>

        <section className="portal-panel">

          <PanelTitle
            icon={<ClipboardList size={19} />}
            title="Exam Marks"
          />

          <DataTable
            headers={["Exam", "Subject", "Marks", "Grade"]}
            rows={marks.map((m) => [
              m.exam?.examName,
              m.subject?.subjectName || m.subject?.name,
              `${m.obtainedMarks ?? "-"} / ${m.totalMarks ?? "-"}`,
              m.grade || "-"
            ])}
            empty="No published marks found."
          />

        </section>

      </div>

      {/* Homework and Exams */}
      <div className="portal-two-columns">

        <section className="portal-panel">

          <PanelTitle
            icon={<BookOpen size={19} />}
            title="Homework"
          />

          <DataTable
            headers={["Title", "Subject", "Due Date"]}
            rows={homework.map((h) => [
              h.title,
              h.subject?.subjectName || h.subject?.name,
              h.dueDate
            ])}
            empty="No homework found."
          />

        </section>

        <section className="portal-panel">

          <PanelTitle
            icon={<GraduationCap size={19} />}
            title="Exams"
          />

          <DataTable
            headers={["Exam", "Type", "Start Date"]}
            rows={exams.map((e) => [
              e.examName,
              e.examType,
              e.startDate
            ])}
            empty="No exams found."
          />

        </section>

      </div>

      {/* Timetable */}
      <section className="portal-panel">

        <PanelTitle
          icon={<CalendarDays size={19} />}
          title="Class Timetable"
        />

        <DataTable
          headers={["Day", "Time", "Subject", "Teacher", "Room"]}
          rows={timetable.map((t) => [
            t.dayOfWeek,
            `${t.startTime || ""} - ${t.endTime || ""}`,
            t.subject?.subjectName || t.subject?.name,
            t.teacher?.firstName
              ? `${t.teacher.firstName} ${t.teacher.lastName || ""}`
              : t.teacher?.name,
            t.roomNumber || "-"
          ])}
          empty="No timetable entries found."
        />

      </section>

    </div>

  );

};

// Dashboard Card
const Stat = ({ icon, label, value, tone }) => (

  <div className="portal-stat">

    <span className={`portal-stat-icon ${tone}`}>
      {icon}
    </span>

    <div>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>

  </div>

);

// Section Heading
const PanelTitle = ({ icon, title }) => (

  <h2 className="portal-panel-title">
    {icon}
    {title}
  </h2>

);

// Profile Information
const Info = ({ label, value }) => (

  <div className="portal-info">

    <small>{label}</small>

    <b>{value || "-"}</b>

  </div>

);

// Data Table
const DataTable = ({ headers, rows, empty }) => (

  <div className="portal-table-wrap">

    {rows.length > 0 ? (

      <table className="portal-table">

        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>

          {rows.map((row, index) => (

            <tr key={index}>

              {row.map((value, columnIndex) => (

                <td key={columnIndex}>
                  {value || "-"}
                </td>

              ))}

            </tr>

          ))}

        </tbody>

      </table>

    ) : (

      <p className="portal-empty">
        {empty}
      </p>

    )}

  </div>

);

export default StudentDashboard;


import { useEffect, useState } from "react";

import {
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  RefreshCw,
  Users,
  LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "../styles/portal-dashboard.css";

const ParentDashboard = () => {

  const { user, logout } = useAuth();

  const [parent, setParent] = useState(null);
  const [children, setChildren] = useState([]);
  const [childData, setChildData] = useState({});

  const [selectedId, setSelectedId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load Parent Dashboard
  const loadDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      // Get Parent Details
      const response = await api.get(
        `/parents/user/${user.userId}`
      );

      const parentInfo = response.data;

      setParent(parentInfo);

      // Get Parent Children
      const students = parentInfo.students || [];

      setChildren(students);

      if (students.length > 0) {

        const selected =
          selectedId &&
          students.some(
            (s) => String(s.studentId) === String(selectedId)
          )
            ? selectedId
            : String(students[0].studentId);

        setSelectedId(selected);

        // Load Each Child Information
        const results = await Promise.all(

          students.map(async (child) => {

            const studentId = child.studentId;

            const sectionId =
              child.classSection?.sectionId;

            const classId =
              child.schoolClass?.classId;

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

            return [
              String(studentId),
              {
                attendance:
                  requests[0].status === "fulfilled"
                    ? requests[0].value.data || []
                    : [],

                marks:
                  requests[1].status === "fulfilled"
                    ? requests[1].value.data || []
                    : [],

                homework:
                  requests[2].status === "fulfilled"
                    ? requests[2].value.data || []
                    : [],

                exams:
                  requests[3].status === "fulfilled"
                    ? requests[3].value.data || []
                    : [],

                timetable:
                  requests[4].status === "fulfilled"
                    ? requests[4].value.data || []
                    : []
              }
            ];

          })

        );

        setChildData(Object.fromEntries(results));

      } else {

        setChildData({});
        setSelectedId("");

      }

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load Parent Dashboard."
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

  if (loading) {

    return (
      <div className="portal-loading">
        Loading Parent Dashboard...
      </div>
    );

  }

  // Selected Child
  const selectedChild = children.find(
    (child) =>
      String(child.studentId) === String(selectedId)
  );

  const data = childData[String(selectedId)] || {
    attendance: [],
    marks: [],
    homework: [],
    exams: [],
    timetable: []
  };

  // Attendance Percentage
  const presentCount = data.attendance.filter(
    (a) =>
      String(a.status).toUpperCase() === "PRESENT"
  ).length;

  const attendancePercent = data.attendance.length
    ? Math.round(
        (presentCount / data.attendance.length) * 100
      )
    : 0;

  return (

    <div className="portal-dashboard">

      {/* Welcome Section */}

      <div className="portal-welcome">

        <div>

          <span className="portal-eyebrow">
            PARENT OVERVIEW
          </span>

          <h1>
            Welcome, {parent?.firstName || user?.email || "Parent"}!
          </h1>

          <p>
            Track your children's attendance, homework and academic progress.
          </p>

        </div>

        <div className="parent-dashboard-actions">

          <button
            className="portal-refresh"
            onClick={loadDashboard}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="parent-logout-btn"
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

      {/* Children List */}

      <section className="portal-panel">

        <h2 className="portal-panel-title">
          <Users size={19} />
          My Children
        </h2>

        {children.length > 0 ? (

          <div className="portal-child-list">

            {children.map((child) => (

              <button
                key={child.studentId}
                className={`portal-child ${
                  String(child.studentId) === String(selectedId)
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedId(String(child.studentId))
                }
              >

                <span className="portal-child-avatar">
                  {(child.firstName || "S").charAt(0)}
                </span>

                <span>

                  <b>
                    {child.firstName} {child.lastName || ""}
                  </b>

                  <small>
                    {child.schoolClass?.className || "Class"}
                    {" - "}
                    {child.classSection?.sectionName || "Section"}
                  </small>

                </span>

              </button>

            ))}

          </div>

        ) : (

          <p className="portal-empty">
            No students are linked to this parent account.
          </p>

        )}

      </section>

      {/* Selected Child Details */}

      {selectedChild && (

        <>

          <div className="portal-section-heading">

            <h2>
              {selectedChild.firstName} {selectedChild.lastName || ""}
            </h2>

            <span>
              Admission No: {selectedChild.admissionNumber || "-"}
            </span>

          </div>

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
              value={data.marks.length}
              tone="green"
            />

            <Stat
              icon={<BookOpen />}
              label="Homework"
              value={data.homework.length}
              tone="purple"
            />

            <Stat
              icon={<CalendarDays />}
              label="Exams"
              value={data.exams.length}
              tone="orange"
            />

          </div>

          {/* Student Profile */}

          <section className="portal-panel">

            <h2 className="portal-panel-title">
              Student Details
            </h2>

            <div className="portal-profile-grid">

              <Info
                label="Admission Number"
                value={selectedChild.admissionNumber}
              />

              <Info
                label="Student Name"
                value={`${selectedChild.firstName || ""} ${selectedChild.lastName || ""}`.trim()}
              />

              <Info
                label="Class"
                value={selectedChild.schoolClass?.className}
              />

              <Info
                label="Section"
                value={selectedChild.classSection?.sectionName}
              />

              <Info
                label="Email"
                value={selectedChild.email || selectedChild.user?.email}
              />

              <Info
                label="Status"
                value={selectedChild.status}
              />

            </div>

          </section>

          {/* Attendance and Marks */}

          <div className="portal-two-columns">

            <section className="portal-panel">

              <h2 className="portal-panel-title">
                <CalendarCheck size={19} />
                Attendance
              </h2>

              <DataTable
                headers={["Date", "Status", "Remarks"]}
                rows={data.attendance.map((a) => [
                  a.attendanceDate,
                  a.status,
                  a.remarks || "-"
                ])}
                empty="No attendance records found."
              />

            </section>

            <section className="portal-panel">

              <h2 className="portal-panel-title">
                <ClipboardList size={19} />
                Exam Marks
              </h2>

              <DataTable
                headers={["Exam", "Subject", "Marks", "Grade"]}
                rows={data.marks.map((m) => [
                  m.exam?.examName,
                  m.subject?.subjectName || m.subject?.name,
                  `${m.obtainedMarks ?? "-"} / ${m.totalMarks ?? "-"}`,
                  m.grade || "-"
                ])}
                empty="No exam marks published."
              />

            </section>

          </div>

          {/* Homework and Exams */}

          <div className="portal-two-columns">

            <section className="portal-panel">

              <h2 className="portal-panel-title">
                <BookOpen size={19} />
                Homework
              </h2>

              <DataTable
                headers={["Title", "Subject", "Due Date"]}
                rows={data.homework.map((h) => [
                  h.title,
                  h.subject?.subjectName || h.subject?.name,
                  h.dueDate
                ])}
                empty="No homework found."
              />

            </section>

            <section className="portal-panel">

              <h2 className="portal-panel-title">
                <CalendarDays size={19} />
                Exams
              </h2>

              <DataTable
                headers={["Exam", "Type", "Start Date"]}
                rows={data.exams.map((e) => [
                  e.examName,
                  e.examType,
                  e.startDate
                ])}
                empty="No exams scheduled."
              />

            </section>

          </div>

          {/* Timetable */}

          <section className="portal-panel">

            <h2 className="portal-panel-title">
              <CalendarDays size={19} />
              Class Timetable
            </h2>

            <DataTable
              headers={[
                "Day",
                "Time",
                "Subject",
                "Teacher",
                "Room"
              ]}
              rows={data.timetable.map((t) => [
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

        </>

      )}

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
              <th key={header}>{header}</th>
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

export default ParentDashboard;

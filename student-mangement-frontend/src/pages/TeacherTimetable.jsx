
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/teacher-timetable.css";

const TeacherTimetable = () => {
  const [timetables, setTimetables] = useState([]);
  const [selectedDay, setSelectedDay] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTimetable();
  }, []);

  const loadTimetable = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/timetables");
      setTimetables(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load timetable"
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredTimetables =
    selectedDay === "ALL"
      ? timetables
      : timetables.filter(
          (item) => item.dayOfWeek === selectedDay
        );

  const days = [
    "ALL",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY"
  ];

  return (
    <div className="teacher-timetable-page">

      <div className="teacher-timetable-heading">
        <div>
          <h2>My Timetable</h2>
          <p>View your school timetable</p>
        </div>

        <button
          type="button"
          onClick={loadTimetable}
          className="teacher-timetable-refresh"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="teacher-timetable-error">
          {error}
        </div>
      )}

      <div className="teacher-timetable-card">

        <div className="teacher-timetable-filter">
          <label>Filter by Day</label>

          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
          >
            {days.map((day) => (
              <option key={day} value={day}>
                {day === "ALL" ? "All Days" : day}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="teacher-timetable-message">
            Loading timetable...
          </p>
        ) : (
          <div className="teacher-timetable-table-wrapper">

            <table className="teacher-timetable-table">

              <thead>
                <tr>
                  <th>Day</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Subject</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Room</th>
                </tr>
              </thead>

              <tbody>

                {filteredTimetables.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="teacher-timetable-empty"
                    >
                      No timetable records found
                    </td>
                  </tr>
                ) : (
                  filteredTimetables.map((item) => (
                    <tr key={item.timetableId}>
                      <td>
                        <span className="teacher-timetable-day">
                          {item.dayOfWeek}
                        </span>
                      </td>

                      <td>
                        {item.schoolClass?.className || "-"}
                      </td>

                      <td>
                        {item.classSection?.sectionName || "-"}
                      </td>

                      <td>
                        {item.subject?.subjectName || "-"}
                      </td>

                      <td>{item.startTime}</td>

                      <td>{item.endTime}</td>

                      <td>{item.roomNumber || "-"}</td>
                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

      <div className="teacher-timetable-summary">
        Total Timetable Records: {filteredTimetables.length}
      </div>

    </div>
  );
};

export default TeacherTimetable;

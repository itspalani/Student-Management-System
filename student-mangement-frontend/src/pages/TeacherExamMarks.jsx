
import { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/teacher-exam-marks.css";

const TeacherExamMarks = () => {
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [examId, setExamId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [obtainedMarks, setObtainedMarks] = useState("");
  const [grade, setGrade] = useState("");
  const [remarks, setRemarks] = useState("");
  const [publishedDate, setPublishedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadStudents();
    loadExams();
    loadSubjects();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await api.get("/students/active");
      setStudents(response.data);
    } catch (err) {
      setError("Unable to load students");
    }
  };

  const loadExams = async () => {
    try {
      const response = await api.get("/exams/active");
      setExams(response.data);
    } catch (err) {
      setError("Unable to load exams");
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

  const loadMarks = async (selectedExamId) => {
    if (!selectedExamId) {
      setMarks([]);
      return;
    }

    try {
      const response = await api.get(
        `/exam-marks/exam/${selectedExamId}`
      );

      setMarks(response.data);
    } catch (err) {
      setError("Unable to load exam marks");
    }
  };

  const handleExamChange = (value) => {
    setExamId(value);
    loadMarks(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      !studentId ||
      !examId ||
      !subjectId ||
      !totalMarks ||
      obtainedMarks === ""
    ) {
      setError("Please fill all required fields");
      return;
    }

    if (Number(obtainedMarks) > Number(totalMarks)) {
      setError("Obtained marks cannot exceed total marks");
      return;
    }

    const markData = {
      studentId: Number(studentId),
      examId: Number(examId),
      subjectId: Number(subjectId),
      totalMarks: Number(totalMarks),
      obtainedMarks: Number(obtainedMarks),
      grade,
      remarks,
      publishedDate
    };

    try {
      setLoading(true);

      await api.post("/exam-marks", markData);

      setMessage("Exam marks added successfully!");

      setStudentId("");
      setSubjectId("");
      setTotalMarks("");
      setObtainedMarks("");
      setGrade("");
      setRemarks("");

      loadMarks(examId);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save exam marks"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="teacher-exam-page">

      <div className="teacher-exam-heading">
        <div>
          <h2>Exam Marks Management</h2>
          <p>Add and view student examination marks</p>
        </div>
      </div>

      {message && (
        <div className="teacher-exam-success">
          {message}
        </div>
      )}

      {error && (
        <div className="teacher-exam-error">
          {error}
        </div>
      )}

      <div className="teacher-exam-card">

        <h3>Add Student Exam Marks</h3>

        <form onSubmit={handleSubmit}>

          <div className="teacher-exam-form-grid">

            <div className="teacher-exam-field">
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

            <div className="teacher-exam-field">
              <label>Select Exam</label>

              <select
                value={examId}
                onChange={(e) => handleExamChange(e.target.value)}
                required
              >
                <option value="">Select Exam</option>

                {exams.map((exam) => (
                  <option
                    key={exam.examId}
                    value={exam.examId}
                  >
                    {exam.examName}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-exam-field">
              <label>Select Subject</label>

              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              >
                <option value="">Select Subject</option>

                {subjects.map((subject) => (
                  <option
                    key={subject.subjectId}
                    value={subject.subjectId}
                  >
                    {subject.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div className="teacher-exam-field">
              <label>Total Marks</label>

              <input
                type="number"
                min="1"
                placeholder="Enter total marks"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                required
              />
            </div>

            <div className="teacher-exam-field">
              <label>Obtained Marks</label>

              <input
                type="number"
                min="0"
                placeholder="Enter obtained marks"
                value={obtainedMarks}
                onChange={(e) => setObtainedMarks(e.target.value)}
                required
              />
            </div>

            <div className="teacher-exam-field">
              <label>Grade</label>

              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              >
                <option value="">Select Grade</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="F">F</option>
              </select>
            </div>

            <div className="teacher-exam-field">
              <label>Published Date</label>

              <input
                type="date"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
              />
            </div>

            <div className="teacher-exam-field">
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
            className="teacher-exam-submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Exam Marks"}
          </button>

        </form>
      </div>

      <div className="teacher-exam-card">

        <h3>Exam Marks Records</h3>

        <div className="teacher-exam-field teacher-exam-filter">
          <label>Select Exam to View Marks</label>

          <select
            value={examId}
            onChange={(e) => handleExamChange(e.target.value)}
          >
            <option value="">Select Exam</option>

            {exams.map((exam) => (
              <option
                key={exam.examId}
                value={exam.examId}
              >
                {exam.examName}
              </option>
            ))}
          </select>
        </div>

        <div className="teacher-exam-table-wrapper">
          <table className="teacher-exam-table">

            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Total Marks</th>
                <th>Obtained Marks</th>
                <th>Grade</th>
                <th>Remarks</th>
              </tr>
            </thead>

            <tbody>
              {marks.length === 0 ? (
                <tr>
                  <td colSpan="6" className="teacher-exam-empty">
                    No exam marks found
                  </td>
                </tr>
              ) : (
                marks.map((item) => (
                  <tr key={item.markId}>
                    <td>
                      {item.student?.firstName || "Student"}
                      {" "}
                      {item.student?.lastName || ""}
                    </td>

                    <td>
                      {item.subject?.subjectName || "-"}
                    </td>

                    <td>{item.totalMarks}</td>

                    <td>{item.obtainedMarks}</td>

                    <td>{item.grade || "-"}</td>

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

export default TeacherExamMarks;

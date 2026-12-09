
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

// Login
import Login from "./pages/Login";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import TeacherLayout from "./layouts/TeacherLayout";

// Dashboards
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import ParentDashboard from "./pages/ParentDashboard";

// Admin Management Pages
import StudentManagement from "./pages/StudentManagement";
import TeacherManagement from "./pages/TeacherManagement";
import ParentManagement from "./pages/ParentManagement";
import ClassManagement from "./pages/ClassManagement";
import SectionManagement from "./pages/SectionManagement";
import SubjectManagement from "./pages/SubjectManagement";
import AttendanceManagement from "./pages/AttendanceManagement";
import ExamManagement from "./pages/ExamManagement";
import ExamMarksManagement from "./pages/ExamMarksManagement";
import HomeworkManagement from "./pages/HomeworkManagement";
import TimetableManagement from "./pages/TimetableManagement";
import AdminModule from "./pages/AdminModule";

// Teacher Pages
import TeacherAttendance from "./pages/TeacherAttendance";
import TeacherExamMarks from "./pages/TeacherExamMarks";
import TeacherHomework from "./pages/TeacherHomework";
import TeacherTimetable from "./pages/TeacherTimetable";

// Other Pages
import Unauthorized from "./pages/Unauthorized";

// Protected Route
import ProtectedRoute from "./components/ProtectedRoute";

// Home Redirect
const HomeRedirect = () => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  switch (user.role) {
    case "ADMIN":
      return <Navigate to="/admin" replace />;

    case "TEACHER":
      return <Navigate to="/teacher" replace />;

    case "STUDENT":
      return <Navigate to="/student" replace />;

    case "PARENT":
      return <Navigate to="/parent" replace />;

    default:
      return <Navigate to="/" replace />;
  }
};

// Main App Routes
const AppRoutes = () => {
  return (
    <Routes>

      {/* Login */}
      <Route path="/" element={<Login />} />

      {/* Unauthorized */}
      <Route
        path="/unauthorized"
        element={<Unauthorized />}
      />

      {/* ADMIN ROUTES */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]} />
        }
      >

        <Route path="/admin" element={<AdminLayout />}>

          <Route
            index
            element={<AdminDashboard />}
          />

          <Route
            path="students"
            element={<StudentManagement />}
          />

          <Route
            path="teachers"
            element={<TeacherManagement />}
          />

          <Route
            path="parents"
            element={<ParentManagement />}
          />

          <Route
            path="classes"
            element={<ClassManagement />}
          />

          <Route
            path="sections"
            element={<SectionManagement />}
          />

          <Route
            path="subjects"
            element={<SubjectManagement />}
          />

          <Route
            path="attendance"
            element={<AttendanceManagement />}
          />

          <Route
            path="exams"
            element={<ExamManagement />}
          />

          <Route
            path="exam-marks"
            element={<ExamMarksManagement />}
          />

          <Route
            path="homework"
            element={<HomeworkManagement />}
          />

          <Route
            path="timetable"
            element={<TimetableManagement />}
          />

          <Route
            path="modules/:moduleName"
            element={<AdminModule />}
          />

          <Route
            path="*"
            element={<Navigate to="/admin" replace />}
          />

        </Route>
      </Route>

      {/* TEACHER ROUTES */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["TEACHER"]} />
        }
      >

        <Route path="/teacher" element={<TeacherLayout />}>

          <Route
            index
            element={<TeacherDashboard />}
          />

          <Route
            path="attendance"
            element={<TeacherAttendance />}
          />

          <Route
            path="exam-marks"
            element={<TeacherExamMarks />}
          />

          <Route
            path="homework"
            element={<TeacherHomework />}
          />

          <Route
            path="timetable"
            element={<TeacherTimetable />}
          />

          <Route
            path="*"
            element={<Navigate to="/teacher" replace />}
          />

        </Route>
      </Route>

      {/* STUDENT ROUTES */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["STUDENT"]} />
        }
      >

        <Route
          path="/student"
          element={<StudentDashboard />}
        />

      </Route>

      {/* PARENT ROUTES */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["PARENT"]} />
        }
      >

        <Route
          path="/parent"
          element={<ParentDashboard />}
        />

      </Route>

      {/* INVALID URL */}
      <Route
        path="*"
        element={<HomeRedirect />}
      />

    </Routes>
  );
};

// Main App Component
const App = () => {
  return (
    <BrowserRouter>

      <AuthProvider>

        <AppRoutes />

      </AuthProvider>

    </BrowserRouter>
  );
};

export default App;

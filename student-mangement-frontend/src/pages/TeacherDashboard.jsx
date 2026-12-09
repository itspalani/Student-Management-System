
import {
  CalendarCheck,
  ClipboardList,
  BookOpen,
  CalendarDays,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/teacher-dashboard.css";

const TeacherDashboard = () => {
  const { user } = useAuth();

  const modules = [
    {
      title: "Attendance",
      description: "Manage student attendance",
      icon: CalendarCheck,
      color: "blue",
      path: "/teacher/attendance",
    },
    {
      title: "Exam Marks",
      description: "Manage student exam marks",
      icon: ClipboardList,
      color: "green",
      path: "/teacher/exam-marks",
    },
    {
      title: "Homework",
      description: "Create and manage assignments",
      icon: BookOpen,
      color: "purple",
      path: "/teacher/homework",
    },
    {
      title: "Timetable",
      description: "View your class timetable",
      icon: CalendarDays,
      color: "orange",
      path: "/teacher/timetable",
    },
  ];

  return (
    <div className="teacher-dashboard">

      <div className="teacher-welcome">
        <div>
          <h2>Welcome, {user?.fullName || "Teacher"}!</h2>
          <p>
            Welcome to your Smart School Teacher Dashboard.
          </p>
        </div>

        <div className="teacher-welcome-icon">
          <Users size={35} />
        </div>
      </div>

      <div className="teacher-dashboard-stats">

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>My Students</span>
            <h3>--</h3>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon green">
            <CalendarCheck size={22} />
          </div>
          <div>
            <span>Attendance</span>
            <h3>--</h3>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon purple">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Exams</span>
            <h3>--</h3>
          </div>
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon orange">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Homework</span>
            <h3>--</h3>
          </div>
        </div>

      </div>

      <div className="teacher-section-heading">
        <div>
          <h3>Academic Management</h3>
          <p>Access your teaching activities</p>
        </div>
      </div>

      <div className="teacher-module-grid">
        {modules.map((module) => {
          const Icon = module.icon;

          return (
            <div className="teacher-module-card" key={module.title}>
              <div className={`teacher-module-icon ${module.color}`}>
                <Icon size={25} />
              </div>

              <h4>{module.title}</h4>
              <p>{module.description}</p>

              <a href={module.path}>
                Open Module
                <ArrowRight size={16} />
              </a>
            </div>
          );
        })}
      </div>

      <div className="teacher-info-card">
        <Clock size={20} />
        <div>
          <h4>Stay Organized</h4>
          <p>
            Check your timetable, manage attendance and
            keep your student records updated.
          </p>
        </div>
      </div>

    </div>
  );
};

export default TeacherDashboard;

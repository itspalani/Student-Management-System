
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  BookOpen,
  CalendarDays,
  GraduationCap,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/teacher-sidebar.css";

const menuItems = [
  {
    title: "MAIN MENU",
    items: [
      {
        name: "Dashboard",
        path: "/teacher",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "ACADEMIC MANAGEMENT",
    items: [
      {
        name: "Attendance",
        path: "/teacher/attendance",
        icon: CalendarCheck,
      },
      {
        name: "Exam Marks",
        path: "/teacher/exam-marks",
        icon: ClipboardList,
      },
      {
        name: "Homework",
        path: "/teacher/homework",
        icon: BookOpen,
      },
      {
        name: "Timetable",
        path: "/teacher/timetable",
        icon: CalendarDays,
      },
    ],
  },
];

const TeacherSidebar = ({ open, closeSidebar }) => {
  const { user } = useAuth();

  const emailInitial = user?.email?.charAt(0)?.toUpperCase() || "T";

  return (
    <>
      {open && (
        <div
          className="teacher-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`teacher-sidebar ${
          open ? "teacher-sidebar-open" : ""
        }`}
      >

        {/* Brand */}
        <div className="teacher-sidebar-brand">

          <div className="teacher-brand-icon">
            <GraduationCap size={27} />
          </div>

          <div className="teacher-brand-text">
            <h2>Smart School</h2>
            <span>Management System</span>
          </div>

          <button
            type="button"
            className="teacher-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>

        </div>

        {/* Profile */}
        <div className="teacher-sidebar-profile">

          <div className="teacher-profile-avatar">
            {emailInitial}
          </div>

          <div className="teacher-profile-details">
            <h4>Teacher</h4>
            <span>{user?.email || "Teacher Account"}</span>
          </div>

        </div>

        {/* Navigation */}
        <nav className="teacher-sidebar-navigation">

          {menuItems.map((group) => (
            <div
              className="teacher-sidebar-group"
              key={group.title}
            >

              <p className="teacher-sidebar-heading">
                {group.title}
              </p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/teacher"}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `teacher-sidebar-link ${
                        isActive ? "active" : ""
                      }`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />

                    <span>{item.name}</span>
                  </NavLink>
                );
              })}

            </div>
          ))}

        </nav>

        {/* Footer */}
        <div className="teacher-sidebar-footer">
          <GraduationCap size={17} />
          <span>Smart School © 2026</span>
        </div>

      </aside>
    </>
  );
};

export default TeacherSidebar;

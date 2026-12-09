
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserRound,
  School,
  BookOpen,
  ClipboardCheck,
  FileText,
  ClipboardList,
  CalendarDays,
  Settings,
  X,
} from "lucide-react";

import "../styles/sidebar.css";

const menuItems = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    ],
  },
  {
    title: "ACADEMIC MANAGEMENT",
    items: [
      { name: "Students", path: "/admin/students", icon: GraduationCap },
      { name: "Teachers", path: "/admin/teachers", icon: Users },
      { name: "Parents", path: "/admin/parents", icon: UserRound },
      { name: "Classes", path: "/admin/classes", icon: School },
      { name: "Sections", path: "/admin/sections", icon: BookOpen },
      { name: "Subjects", path: "/admin/subjects", icon: BookOpen },
    ],
  },
  {
    title: "SCHOOL ACTIVITIES",
    items: [
      { name: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
      { name: "Exams", path: "/admin/exams", icon: FileText },
      { name: "Exam Marks", path: "/admin/exam-marks", icon: ClipboardList },
      { name: "Homework", path: "/admin/homework", icon: BookOpen },
      { name: "Timetable", path: "/admin/timetable", icon: CalendarDays },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { name: "User Management", path: "/admin/users", icon: Settings },
    ],
  },
];

const Sidebar = ({ open, closeSidebar }) => {
  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>Smart School</h2>
            <span>Management System</span>
          </div>

          <button className="sidebar-close" onClick={closeSidebar}>
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">A</div>
          <div>
            <h4>Administrator</h4>
            <span>Super Admin</span>
          </div>
        </div>

        <nav className="sidebar-navigation">
          {menuItems.map((group) => (
            <div className="sidebar-group" key={group.title}>
              <p className="sidebar-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/admin"}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `sidebar-link ${isActive ? "active" : ""}`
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

        <div className="sidebar-footer">
          <GraduationCap size={17} />
          <span>Smart School © 2026</span>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;


import { Menu, Bell, LogOut, UserRound } from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "../styles/teacher-navbar.css";

const TeacherNavbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      logout();
    }
  };

  return (
    <header className="teacher-navbar">

      {/* Left */}
      <div className="teacher-navbar-left">

        <button
          type="button"
          className="teacher-menu-btn"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={23} />
        </button>

        <div className="teacher-navbar-title">
          <h3>Teacher Portal</h3>
          <span>Smart School Management System</span>
        </div>

      </div>

      {/* Right */}
      <div className="teacher-navbar-right">

        <button
          type="button"
          className="teacher-notification-btn"
          title="Notifications"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="teacher-navbar-profile">

          <div className="teacher-navbar-avatar">
            <UserRound size={19} />
          </div>

          <div className="teacher-navbar-user">
            <strong>Teacher</strong>
            <span>{user?.email || "Teacher Account"}</span>
          </div>

        </div>

        <button
          type="button"
          className="teacher-logout-btn"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

      </div>

    </header>
  );
};

export default TeacherNavbar;

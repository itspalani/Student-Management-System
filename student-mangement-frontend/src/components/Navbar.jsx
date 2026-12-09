
import { Menu, Bell, Search, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button className="menu-button" onClick={onMenuClick}>
          <Menu size={23} />
        </button>

        <div className="navbar-search">
          <Search size={18} />
          <input type="text" placeholder="Search here..." />
        </div>
      </div>

      <div className="navbar-right">
        <button className="notification-button" title="Notifications">
          <Bell size={21} />
          <span className="notification-dot"></span>
        </button>

        <div className="navbar-user">
          <div className="navbar-avatar">A</div>
          <div className="navbar-user-details">
            <strong>Admin</strong>
            <span>{user?.email || "Administrator"}</span>
          </div>
        </div>

        <button className="logout-button" onClick={logout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;

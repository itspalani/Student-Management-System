
import { useState } from "react";
import { Outlet } from "react-router-dom";

import TeacherSidebar from "../components/TeacherSidebar";
import TeacherNavbar from "../components/TeacherNavbar";

import "../styles/teacher-layout.css";

const TeacherLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="teacher-layout">

      <TeacherSidebar
        open={sidebarOpen}
        closeSidebar={closeSidebar}
      />

      <div className="teacher-main">

        <TeacherNavbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="teacher-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default TeacherLayout;

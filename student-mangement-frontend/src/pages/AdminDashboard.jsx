
import { useEffect, useState } from "react";
import {
  GraduationCap,
  Users,
  UserRound,
  School,
  TrendingUp,
  CalendarCheck,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import api from "../services/api";
import "../styles/dashboard.css";

const chartData = [
  { month: "Jan", students: 120 },
  { month: "Feb", students: 145 },
  { month: "Mar", students: 138 },
  { month: "Apr", students: 170 },
  { month: "May", students: 190 },
  { month: "Jun", students: 210 },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    parents: 0,
    classes: 0,
  });

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setApiError("");

        const results = await Promise.all([
          api.get("/students"),
          api.get("/teachers"),
          api.get("/parents"),
          api.get("/classes"),
        ]);

        setStats({
          students: results[0].data.length,
          teachers: results[1].data.length,
          parents: results[2].data.length,
          classes: results[3].data.length,
        });
      } catch (error) {
        setApiError(
          error.response?.data?.message ||
          "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: "Total Students",
      value: stats.students,
      icon: GraduationCap,
      color: "blue",
      description: "Registered students",
    },
    {
      title: "Total Teachers",
      value: stats.teachers,
      icon: Users,
      color: "purple",
      description: "Registered teachers",
    },
    {
      title: "Total Parents",
      value: stats.parents,
      icon: UserRound,
      color: "orange",
      description: "Registered parents",
    },
    {
      title: "Total Classes",
      value: stats.classes,
      icon: School,
      color: "green",
      description: "Available classes",
    },
  ];

  return (
    <div className="dashboard-page">

      <div className="dashboard-heading">
        <div>
          <p className="dashboard-date">SCHOOL MANAGEMENT</p>
          <h1>Admin Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back! Here's what's happening in your school.
          </p>
        </div>

        <div className="dashboard-status">
          <span className="status-dot"></span>
          Academic Management
        </div>
      </div>

      {apiError && (
        <div className="dashboard-error">
          {apiError}
        </div>
      )}

      <section className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className="stat-card-top">
                <div className={`stat-icon ${card.color}`}>
                  <Icon size={23} />
                </div>

                <ArrowUpRight size={19} className="stat-arrow" />
              </div>

              <div className="stat-card-info">
                <p>{card.title}</p>
                <h2>
                  {loading ? "..." : card.value}
                </h2>
                <span>{card.description}</span>
              </div>
            </div>
          );
        })}
      </section>

      <section className="dashboard-middle">

        <div className="dashboard-panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Student Overview</h3>
              <p>Monthly student statistics</p>
            </div>
            <TrendingUp size={21} />
          </div>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e9edf3"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar
                  dataKey="students"
                  fill="#3978e8"
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>School Information</h3>
              <p>Management overview</p>
            </div>
            <School size={21} />
          </div>

          <div className="quick-item">
            <div className="quick-icon blue">
              <CalendarCheck size={20} />
            </div>
            <div>
              <strong>Attendance</strong>
              <p>Manage student attendance</p>
            </div>
          </div>

          <div className="quick-item">
            <div className="quick-icon purple">
              <Clock size={20} />
            </div>
            <div>
              <strong>Timetable</strong>
              <p>Manage school schedules</p>
            </div>
          </div>

          <div className="quick-item">
            <div className="quick-icon orange">
              <GraduationCap size={20} />
            </div>
            <div>
              <strong>Examinations</strong>
              <p>Manage exams and marks</p>
            </div>
          </div>
        </div>

      </section>

      <section className="dashboard-panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>School Management Modules</h3>
            <p>Available administration modules</p>
          </div>
        </div>

        <div className="module-summary-grid">
          {[
            ["Students", "Manage student records"],
            ["Teachers", "Manage teacher records"],
            ["Parents", "Manage parent records"],
            ["Classes", "Manage classes and sections"],
            ["Subjects", "Manage school subjects"],
            ["Attendance", "Track attendance"],
            ["Exams", "Manage examinations"],
            ["Homework", "Manage assignments"],
          ].map(([title, description]) => (
            <div className="module-summary" key={title}>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="dashboard-footer">
        Smart School Management System · Admin Panel
      </footer>

    </div>
  );
};

export default AdminDashboard;

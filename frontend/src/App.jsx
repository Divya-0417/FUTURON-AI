
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import "./App.css";

import Dashboard from "./Dashboard";
import ResumeAnalysis from "./ResumeAnalysis";
import CareerPaths from "./CareerPaths";
import SkillGapAnalysis from "./SkillGapAnalysis";
import CareerSimulator from "./CareerSimulator";
import PlacementPreparation from "./PlacementPreparation";
import AptitudePractice from "./AptitudePractice";
import TechnicalPreparation from "./TechnicalPreparation";
import PlacementProgress from "./PlacementProgress";
import LearningRoadmap from "./LearningRoadmap";
import AIChat from "./AIChat";

import API_URL from "./api";

const menuItems = [
  { label: "Dashboard", path: "/dashboard", icon: "⌂" },
  { label: "Resume Analysis", path: "/resume-analysis", icon: "▤" },
  { label: "Career Paths", path: "/career-paths", icon: "⌁" },
  { label: "Skill Gap Analysis", path: "/skill-gap-analysis", icon: "◈" },
  { label: "Learning Roadmap", path: "/learning-roadmap", icon: "◎" },
  { label: "Career Simulator", path: "/career-simulator", icon: "↗" },
  { label: "AI Career Chat", path: "/ai-career-chat", icon: "✦" },
  { label: "Placement Preparation", path: "/placement-preparation", icon: "✧" },
];

const inputStyle = {
  width: "100%",
  padding: "13px 15px",
  border: "1px solid #ded9ee",
  borderRadius: "10px",
  outline: "none",
  fontSize: "14px",
  boxSizing: "border-box",
  background: "#ffffff",
  color: "#29243b",
};

const labelStyle = {
  display: "block",
  color: "#49435b",
  fontSize: "13px",
  fontWeight: "600",
  marginBottom: "8px",
};

const messageStyle = (color) => ({
  color,
  background: color === "#16834a" ? "#edfaf2" : "#fff0ef",
  borderRadius: "8px",
  padding: "10px",
  fontSize: "13px",
  marginBottom: "15px",
});

function AuthPage({ mode, onLogin }) {
  const navigate = useNavigate();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isRegister && !fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";

      const body = isRegister
        ? {
            full_name: fullName.trim(),
            email: email.trim(),
            password,
          }
        : {
            email: email.trim(),
            password,
          };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Something went wrong. Please try again."
        );
      }

      if (isRegister) {
        setSuccess("Account created successfully! Please log in.");
        setTimeout(() => navigate("/login"), 1000);
      } else {
        if (!data.access_token) {
          throw new Error("Login succeeded but no access token was returned.");
        }

        onLogin(data);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        boxSizing: "border-box",
        background: "linear-gradient(135deg, #f4f0ff, #ece8fb, #f9f7ff)",
        fontFamily: "inherit",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "#ffffff",
          borderRadius: "22px",
          padding: "38px",
          boxShadow: "0 15px 50px rgba(65, 45, 110, 0.12)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <h1
            style={{
              fontSize: "27px",
              color: "#6845b5",
              margin: "0 0 10px",
              fontWeight: "800",
            }}
          >
            ✦ FUTURON <span style={{ color: "#a38ad8" }}>AI</span>
          </h1>

          <h2 style={{ color: "#29243b", fontSize: "22px", margin: "18px 0 8px" }}>
            {isRegister ? "Create Your Account" : "Welcome Back"}
          </h2>

          <p style={{ color: "#858093", fontSize: "14px", margin: 0 }}>
            {isRegister
              ? "Start building your future career with us."
              : "Sign in to continue your career journey."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: "17px" }}>
              <label style={labelStyle}>Full Name</label>
              <input
                style={inputStyle}
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                minLength={2}
              />
            </div>
          )}

          <div style={{ marginBottom: "17px" }}>
            <label style={labelStyle}>Email Address</label>
            <input
              style={inputStyle}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>Password</label>
            <input
              style={inputStyle}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={isRegister ? 8 : undefined}
            />
            {isRegister && (
              <p style={{ fontSize: "11px", color: "#898397", margin: "6px 0 0" }}>
                Password must contain at least 8 characters.
              </p>
            )}
          </div>

          {error && <p style={messageStyle("#b42318")}>{error}</p>}

          {success && <p style={messageStyle("#16834a")}>{success}</p>}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              border: "none",
              borderRadius: "10px",
              color: "#ffffff",
              background: loading ? "#9d88ca" : "#7652bd",
              fontSize: "15px",
              fontWeight: "700",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading
              ? "Please wait..."
              : isRegister
              ? "Create Account"
              : "Login"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "24px",
            color: "#777185",
            fontSize: "13px",
          }}
        >
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <button
            type="button"
            onClick={() => navigate(isRegister ? "/login" : "/register")}
            style={{
              background: "none",
              border: "none",
              color: "#7049b6",
              fontWeight: "700",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

function AppLayout({ student, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedRole, setSelectedRole] = useState(() => {
    return localStorage.getItem("futuron_selected_role") || "";
  });

  useEffect(() => {
    if (selectedRole) {
      localStorage.setItem("futuron_selected_role", selectedRole);
    } else {
      localStorage.removeItem("futuron_selected_role");
    }
  }, [selectedRole]);

  const activeItem = menuItems.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(item.path + "/")
  );

  const activePage = activeItem?.label || "Dashboard";

  const navigateToPage = (page) => {
    const item = menuItems.find((menu) => menu.label === page);
    if (item) navigate(item.path);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          ✦ FUTURON<span> AI</span>
        </h2>

        <p className="menu-heading">WORKSPACE</p>

        {menuItems.map((item) => (
          <button
            key={item.path}
            className={`menu-item ${
              activePage === item.label ? "active" : ""
            }`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <h3>Your career journey starts here.</h3>
          <p>Discover your strengths and prepare for your future.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Workspace / {activePage}</span>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <span style={{ color: "#66548b", fontSize: "13px" }}>
              {student?.full_name || "Student"}
            </span>

            <button
              onClick={onLogout}
              style={{
                border: "1px solid #ded7ee",
                background: "#ffffff",
                color: "#6948a8",
                padding: "8px 13px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route
              path="/dashboard"
              element={
                <Dashboard
                  selectedRole={selectedRole}
                  setActivePage={navigateToPage}
                />
              }
            />

            <Route path="/resume-analysis" element={<ResumeAnalysis />} />

            <Route
              path="/career-paths"
              element={
                <CareerPaths
                  selectedRole={selectedRole}
                  setSelectedRole={setSelectedRole}
                />
              }
            />

            <Route
  path="/skill-gap-analysis"
  element={
    <SkillGapAnalysis
      selectedRole={selectedRole}
      setSelectedRole={setSelectedRole}
    />
  }
/>

            <Route
              path="/career-simulator"
              element={<CareerSimulator />}
            />

            <Route
              path="/ai-career-chat"
              element={<AIChat />}
            />

            <Route
              path="/placement-preparation"
              element={<PlacementPreparation />}
            />

            <Route
              path="/placement-preparation/aptitude"
              element={
                <AptitudePractice
                  onBack={() => navigate("/placement-preparation")}
                />
              }
            />

            <Route
              path="/placement-preparation/technical"
              element={<TechnicalPreparation />}
            />

            <Route
              path="/placement-preparation/progress"
              element={
                <PlacementProgress
                  selectedRole={selectedRole}
                  setSelectedRole={setSelectedRole}
                />
              }
            />

            <Route
              path="/learning-roadmap"
              element={
                <LearningRoadmap
                  selectedRole={selectedRole}
                  setSelectedRole={setSelectedRole}
                />
              }
            />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </section>
      </main>
    </div>
  );
}

function AppRouter() {
  const navigate = useNavigate();

  const [token, setToken] = useState(
    () => localStorage.getItem("futuron_access_token") || ""
  );

  const [student, setStudent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("futuron_student") || "null");
    } catch {
      return null;
    }
  });

  const handleLogin = (data) => {
    localStorage.setItem("futuron_access_token", data.access_token);

    const studentData = {
      student_id: data.student_id,
      full_name: data.full_name,
      email: data.email,
    };

    localStorage.setItem("futuron_student", JSON.stringify(studentData));

    setToken(data.access_token);
    setStudent(studentData);
  };

  const handleLogout = () => {
    localStorage.removeItem("futuron_access_token");
    localStorage.removeItem("futuron_student");

    setToken("");
    setStudent(null);

    navigate("/login", { replace: true });
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="login" onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          token ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AuthPage mode="register" onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/*"
        element={
          token ? (
            <AppLayout student={student} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  );
}

export default App;

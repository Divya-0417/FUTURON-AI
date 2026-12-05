
import { useEffect, useMemo, useState } from "react";
import API_URL from "./api";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const STATUS_COLORS = {
  Completed: "#35a879",
  "In Progress": "#8062d9",
  "Not Started": "#d9d5e7",
};

function Dashboard({ selectedRole, setActivePage }) {
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedRole) {
      setProgressData([]);
      return;
    }

    const controller = new AbortController();

    async function fetchProgress() {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("futuron_access_token");

        if (!token) {
          throw new Error("Please log in again to view your progress.");
        }

        const url =
          `${API_URL}/get-skill-progress` +
          `?target_role=${encodeURIComponent(selectedRole)}`;

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("futuron_access_token");
          localStorage.removeItem("futuron_student");
          window.location.href = "/login";
          return;
        }

        if (!response.ok) {
          throw new Error(data.detail || "Unable to load progress.");
        }

        setProgressData(data.saved_progress || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to load progress.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProgress();

    return () => controller.abort();
  }, [selectedRole]);

  const chartData = useMemo(() => {
    return progressData.map((item) => ({
      skill: item.skill,
      progress: Number(item.progress_percentage || 0),
      status: item.status || "Not Started",
    }));
  }, [progressData]);

  const statusData = useMemo(() => {
    const counts = {
      Completed: 0,
      "In Progress": 0,
      "Not Started": 0,
    };

    chartData.forEach((item) => {
      let status = item.status;

      if (item.progress >= 100) {
        status = "Completed";
      } else if (item.progress > 0) {
        status = "In Progress";
      }

      if (counts[status] !== undefined) {
        counts[status] += 1;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [chartData]);

  const completedCount =
    statusData.find((item) => item.name === "Completed")?.value || 0;

  const inProgressCount =
    statusData.find((item) => item.name === "In Progress")?.value || 0;

  const notStartedCount =
    statusData.find((item) => item.name === "Not Started")?.value || 0;

  const averageProgress = chartData.length
    ? Math.round(
        chartData.reduce((total, item) => total + item.progress, 0) /
          chartData.length
      )
    : 0;

  return (
    <div className="dashboard-page">
      <div className="welcome">
        <div>
          <p className="eyebrow">YOUR PERSONAL CAREER ASSISTANT</p>
          <h1>Build your future with confidence.</h1>
          <p className="subtitle">
            Understand your skills, discover career opportunities
            and create a personalised path to success.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => setActivePage("Resume Analysis")}
        >
          + Analyse Resume
        </button>
      </div>

      <div className="hero">
        <div>
          <p className="hero-label">
            ✦ AI-POWERED CAREER INTELLIGENCE
          </p>

          <h2>
            Discover where you are.
            <br />
            <span>Explore where you can go.</span>
          </h2>

          <p>
            Your skills tell a story. Understand your strengths,
            identify skill gaps and plan your next move.
          </p>

          <button onClick={() => setActivePage("Career Paths")}>
            Explore Career Paths →
          </button>
        </div>

        <div className="hero-symbol">✦</div>
      </div>

      <div className="section-title">
        <h2>Your Career Overview</h2>
        <p>
          {selectedRole
            ? `Learning progress for ${selectedRole}`
            : "Select a career role to view your learning progress."}
        </p>
      </div>

      <div className="stats">
        <div className="stat-card">
          <span>▤</span>
          <h2>{progressData.length}</h2>
          <p>Skills Tracked</p>
          <small>Skills saved in your learning roadmap</small>
        </div>

        <div className="stat-card">
          <span>◎</span>
          <h2>36</h2>
          <p>Career Roles</p>
          <small>Explore multiple career domains</small>
        </div>

        <div className="stat-card">
          <span>↗</span>
          <h2>{averageProgress}%</h2>
          <p>Average Progress</p>
          <small>Across your tracked skills</small>
        </div>

        <div className="stat-card">
          <span>✦</span>
          <h2>{completedCount}</h2>
          <p>Skills Completed</p>
          <small>{inProgressCount} currently in progress</small>
        </div>
      </div>

      {loading && (
        <div className="dashboard-message">
          Loading your saved learning progress...
        </div>
      )}

      {error && (
        <div className="error-message">{error}</div>
      )}

      {!selectedRole && (
        <div className="dashboard-empty">
          <h3>Choose your career direction</h3>
          <p>
            Select a role in Career Paths to see your saved skill
            progress and interactive charts here.
          </p>
          <button
            className="career-fit-button"
            onClick={() => setActivePage("Career Paths")}
          >
            Explore Career Roles
          </button>
        </div>
      )}

      {selectedRole && !loading && !error && (
        <>
          {progressData.length > 0 ? (
            <>
              <div className="dashboard-chart-grid">
                <div className="dashboard-chart-card">
                  <div className="dashboard-chart-heading">
                    <div>
                      <h3>Learning Status</h3>
                      <p>Breakdown of your tracked skills</p>
                    </div>
                    <span className="dashboard-chart-icon">◉</span>
                  </div>

                  <div className="dashboard-pie">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                        >
                          {statusData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={STATUS_COLORS[entry.name]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="dashboard-status-summary">
                    <div>
                      <strong>{completedCount}</strong>
                      <span>Completed</span>
                    </div>
                    <div>
                      <strong>{inProgressCount}</strong>
                      <span>In Progress</span>
                    </div>
                    <div>
                      <strong>{notStartedCount}</strong>
                      <span>Not Started</span>
                    </div>
                  </div>
                </div>

                <div className="dashboard-chart-card">
                  <div className="dashboard-chart-heading">
                    <div>
                      <h3>Skill Progress</h3>
                      <p>Progress percentage by skill</p>
                    </div>
                    <span className="dashboard-chart-icon">▥</span>
                  </div>

                  <div className="dashboard-bar">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{
                          top: 5,
                          right: 20,
                          left: 10,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          unit="%"
                        />
                        <YAxis
                          type="category"
                          dataKey="skill"
                          width={105}
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip
                          formatter={(value) => [`${value}%`, "Progress"]}
                        />
                        <Bar
                          dataKey="progress"
                          fill="#8062d9"
                          radius={[0, 7, 7, 0]}
                          barSize={17}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="dashboard-chart-card dashboard-overall-card">
                <div className="dashboard-chart-heading">
                  <div>
                    <h3>Career Learning Progress</h3>
                    <p>
                      Your average progress for {selectedRole}
                    </p>
                  </div>
                  <strong className="dashboard-average">
                    {averageProgress}%
                  </strong>
                </div>

                <div className="learning-progress-track">
                  <div
                    className="learning-progress-fill"
                    style={{ width: `${averageProgress}%` }}
                  />
                </div>

                <p className="dashboard-footnote">
                  Based on {progressData.length} saved skill records.
                </p>
              </div>
            </>
          ) : (
            <div className="dashboard-empty">
              <h3>No saved progress yet</h3>
              <p>
                Generate your {selectedRole} learning path and save
                your skill updates. Your charts will appear here.
              </p>
              <button
                className="career-fit-button"
                onClick={() => setActivePage("Career Paths")}
              >
                Open Learning Path
              </button>
            </div>
          )}
        </>
      )}

      <div className="bottom-grid">
        <div className="panel">
          <h2>Start Your Career Journey</h2>
          <p>
            Follow these steps to make the most of FUTURON AI.
          </p>

          {[
            ["01", "Upload your resume", "Let the system understand your profile."],
            ["02", "Discover career opportunities", "Explore roles based on your skills."],
            ["03", "Identify skill gaps", "Understand what you need to improve."],
            ["04", "Follow your learning roadmap", "Build skills and track your progress."],
          ].map(([number, title, description]) => (
            <div className="step" key={number}>
              <span>{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="panel ai-panel">
          <div className="ai-icon">✧</div>
          <h2>Your AI Career Mentor</h2>
          <p>
            Get guidance on career choices, skill development,
            learning priorities and placement preparation.
          </p>
          <button onClick={() => setActivePage("Career Paths")}>
            Explore My Future →
          </button>
        </div>
      </div>

      <p className="dashboard-footnote dashboard-disclaimer">
        Progress charts reflect saved skill records, not a prediction
        of placement or job readiness.
      </p>

      <footer>FUTURON AI · Your Future, Made Clearer.</footer>
    </div>
  );
}

export default Dashboard;

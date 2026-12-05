
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import API_URL from "./api";

function PlacementProgress({ selectedRole, setSelectedRole }) {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [error, setError] = useState("");

  // Fetch public career options.
  useEffect(() => {
    async function fetchRoles() {
      try {
        const response = await fetch(`${API_URL}/career-roles`);

        if (!response.ok) {
          throw new Error("Unable to load career roles.");
        }

        const data = await response.json();

        const roleList = Array.isArray(data)
          ? data
          : data.roles || data.career_roles || [];

        setRoles(roleList);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingRoles(false);
      }
    }

    fetchRoles();
  }, []);

  // Fetch progress belonging to the logged-in student.
  useEffect(() => {
    if (!selectedRole) {
      setSkills([]);
      setLoadingProgress(false);
      return;
    }

    const controller = new AbortController();

    async function fetchProgress() {
      setLoadingProgress(true);
      setError("");

      try {
        const token = localStorage.getItem("futuron_access_token");

        if (!token) {
          localStorage.removeItem("futuron_student");
          navigate("/login");
          return;
        }

        const url =
          `${API_URL}/get-skill-progress?target_role=` +
          encodeURIComponent(selectedRole);

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          localStorage.removeItem("futuron_access_token");
          localStorage.removeItem("futuron_student");
          navigate("/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Unable to load saved learning progress."
          );
        }

        setSkills(data.saved_progress || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
          setSkills([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingProgress(false);
        }
      }
    }

    fetchProgress();

    return () => controller.abort();
  }, [selectedRole, navigate]);

  const getRoleName = (role) =>
    typeof role === "string"
      ? role
      : role.role_name || role.name || role.title || "";

  const stats = useMemo(() => {
    const total = skills.length;

    const completed = skills.filter(
      (skill) => skill.status === "Completed"
    ).length;

    const inProgress = skills.filter(
      (skill) => skill.status === "In Progress"
    ).length;

    const notStarted = skills.filter(
      (skill) => skill.status === "Not Started"
    ).length;

    const average = total
      ? Math.round(
          skills.reduce(
            (sum, skill) =>
              sum + Number(skill.progress_percentage || 0),
            0
          ) / total
        )
      : 0;

    return {
      total,
      completed,
      inProgress,
      notStarted,
      average,
    };
  }, [skills]);

  const chartData = skills.map((skill) => ({
    skill: skill.skill,
    progress: Number(skill.progress_percentage || 0),
  }));

  const milestones = [
    {
      title: "Start your learning journey",
      description: "Save progress for your first career skill.",
      achieved: stats.total > 0,
    },
    {
      title: "Complete your first skill",
      description: "Mark at least one skill as Completed.",
      achieved: stats.completed >= 1,
    },
    {
      title: "Complete half of your tracked skills",
      description: "Finish at least half of the skills you are tracking.",
      achieved:
        stats.total > 0 &&
        stats.completed >= Math.ceil(stats.total / 2),
    },
    {
      title: "Complete all tracked skills",
      description: "Finish every skill currently saved in this tracker.",
      achieved:
        stats.total > 0 && stats.completed === stats.total,
    },
  ];

  return (
    <div className="placement-progress-page">
      <button
        className="placement-progress-back"
        onClick={() => navigate("/placement-preparation")}
      >
        ← Back to Placement Preparation
      </button>

      <div className="placement-progress-header">
        <div>
          <span>FUTURON CAREER ZONE</span>
          <h1>Learning & Placement Progress</h1>
          <p>
            Track your learning journey, celebrate completed skills
            and stay focused on your career goals.
          </p>
        </div>

        <div className="placement-progress-header-icon">📈</div>
      </div>

      <div className="placement-progress-role">
        <label htmlFor="progress-role">Selected Career Goal</label>

        <select
          id="progress-role"
          value={selectedRole}
          onChange={(e) => setSelectedRole(e.target.value)}
          disabled={loadingRoles}
        >
          <option value="">Choose your career goal</option>

          {roles.map((role, index) => {
            const name = getRoleName(role);

            return (
              <option key={role.id || name || index} value={name}>
                {name}
              </option>
            );
          })}
        </select>
      </div>

      {loadingRoles && <p>Loading career options...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loadingRoles && !selectedRole && !error && (
        <div className="placement-progress-empty">
          <span>🎯</span>
          <h3>Choose your career goal</h3>
          <p>
            Select a career above or choose one from Career Paths
            or Learning Roadmap to view your saved progress.
          </p>
          <button onClick={() => navigate("/career-paths")}>
            Explore Career Paths →
          </button>
        </div>
      )}

      {!loadingRoles && selectedRole && !error && (
        <>
          {loadingProgress ? (
            <p>Loading your saved learning progress...</p>
          ) : (
            <>
              <div className="placement-progress-stats">
                <div className="placement-progress-stat">
                  <span>Overall Learning Progress</span>
                  <h2>{stats.average}%</h2>
                  <p>Average across tracked skills</p>
                </div>

                <div className="placement-progress-stat">
                  <span>Skills Tracked</span>
                  <h2>{stats.total}</h2>
                  <p>Skills saved in your roadmap</p>
                </div>

                <div className="placement-progress-stat">
                  <span>Skills Completed</span>
                  <h2>{stats.completed}</h2>
                  <p>Successfully completed</p>
                </div>

                <div className="placement-progress-stat">
                  <span>In Progress</span>
                  <h2>{stats.inProgress}</h2>
                  <p>Skills currently being developed</p>
                </div>
              </div>

              <div className="placement-progress-card">
                <h2>Learning Progress Overview</h2>
                <p>Your saved progress for {selectedRole}.</p>

                <div className="learning-progress-summary">
                  <div>
                    <span>Completed</span>
                    <strong>{stats.completed}</strong>
                  </div>

                  <div>
                    <span>In Progress</span>
                    <strong>{stats.inProgress}</strong>
                  </div>

                  <div>
                    <span>Not Started</span>
                    <strong>{stats.notStarted}</strong>
                  </div>
                </div>

                {skills.length > 0 ? (
                  <div className="placement-progress-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="skill" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar
                          dataKey="progress"
                          name="Progress (%)"
                          fill="#8b5cf6"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="placement-progress-empty">
                    <span>📚</span>
                    <h3>No saved learning progress yet</h3>
                    <p>
                      Generate a learning roadmap and save your
                      skill progress to see your dashboard here.
                    </p>
                    <button onClick={() => navigate("/learning-roadmap")}>
                      Explore Learning Roadmap →
                    </button>
                  </div>
                )}
              </div>

              <div className="placement-progress-card">
                <h2>Your Learning Milestones</h2>
                <p>
                  Milestones are based on your actual saved skill progress.
                </p>

                <div className="learning-milestones">
                  {milestones.map((milestone, index) => (
                    <div
                      className="learning-milestone"
                      key={milestone.title}
                    >
                      <span
                        className={
                          milestone.achieved
                            ? "learning-milestone-icon achieved"
                            : "learning-milestone-icon"
                        }
                      >
                        {milestone.achieved
                          ? "✓"
                          : String(index + 1).padStart(2, "0")}
                      </span>

                      <div>
                        <h3>{milestone.title}</h3>
                        <p>{milestone.description}</p>
                      </div>

                      <strong>
                        {milestone.achieved ? "Achieved" : "Pending"}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="placement-progress-card">
                <h2>Tracked Skills</h2>

                {skills.length > 0 ? (
                  <div className="learning-tracked-skills">
                    {skills.map((skill) => (
                      <div
                        className="learning-tracked-skill"
                        key={skill.skill}
                      >
                        <div className="learning-tracked-skill-heading">
                          <strong>{skill.skill}</strong>
                          <span>{skill.status}</span>
                        </div>

                        <div className="learning-progress-track">
                          <div
                            className="learning-progress-fill"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(
                                  0,
                                  Number(skill.progress_percentage || 0)
                                )
                              )}%`,
                            }}
                          />
                        </div>

                        <small>
                          {skill.progress_percentage || 0}% completed
                        </small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>
                    Your tracked skills will appear here once you
                    save progress in your learning roadmap.
                  </p>
                )}
              </div>

              <div className="placement-progress-tip">
                <strong>💡 Keep Moving Forward</strong>
                <p>
                  Focus on understanding and completing one skill
                  at a time. Consistent learning builds long-term
                  placement confidence.
                </p>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default PlacementProgress;


import { useEffect, useState } from "react";
import API_URL from "./api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function CareerSimulator() {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [file, setFile] = useState(null);
  const [plannedSkills, setPlannedSkills] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/career-roles`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load career roles.");
        return response.json();
      })
      .then((data) => {
        const roleList = Array.isArray(data)
          ? data
          : data.roles || data.career_roles || [];

        setRoles(roleList);

        if (roleList.length > 0) {
          const firstRole =
            typeof roleList[0] === "string"
              ? roleList[0]
              : roleList[0].role_name || roleList[0].name;

          setSelectedRole(firstRole || "");
        }
      })
      .catch((err) => setError(err.message));
  }, []);

  const simulateGrowth = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please upload your resume PDF.");
      return;
    }

    if (!selectedRole) {
      setError("Please select a target career.");
      return;
    }

    if (!plannedSkills.trim()) {
      setError("Please enter at least one skill you plan to learn.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("target_role", selectedRole);
      formData.append("planned_skills", plannedSkills);

      const response = await fetch(
        `${API_URL}/simulate-career-growth`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Career simulation failed. Please try again."
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = result
    ? [
        {
          name: "Current Fit",
          score: Number(result.current_match_score) || 0,
        },
        {
          name: "Projected Fit",
          score: Number(result.projected_match_score) || 0,
        },
      ]
    : [];

  return (
    <div className="sim-page">
      <div className="sim-heading">
        <div>
          <p className="sim-eyebrow">CAREER GROWTH LAB</p>
          <h1>Career Simulator</h1>
          <p>
            Discover how learning new skills could improve your career fit.
          </p>
        </div>
        <div className="sim-heading-icon">↗</div>
      </div>

      <div className="sim-intro-card">
        <div className="sim-intro-icon">✦</div>
        <div>
          <h3>What if you learned something new?</h3>
          <p>
            Experiment with future skills and explore how your career-fit
            score could change before you start learning them.
          </p>
        </div>
      </div>

      <form className="sim-form-card" onSubmit={simulateGrowth}>
        <div className="sim-section-title">
          <span>01</span>
          <div>
            <h2>Set up your simulation</h2>
            <p>Choose your career goal and planned skills.</p>
          </div>
        </div>

        <div className="sim-form-grid">
          <div className="sim-field">
            <label>Target Career</label>
            <select
              value={selectedRole}
              onChange={(e) => {
                setSelectedRole(e.target.value);
                setResult(null);
              }}
            >
              {roles.map((role, index) => {
                const roleName =
                  typeof role === "string"
                    ? role
                    : role.role_name || role.name;

                return (
                  <option key={roleName || index} value={roleName}>
                    {roleName}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="sim-field">
            <label>Upload Your Resume (PDF)</label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => {
                setFile(e.target.files?.[0] || null);
                setResult(null);
              }}
            />
            {file && <small>Selected: {file.name}</small>}
          </div>
        </div>

        <div className="sim-field sim-planned-field">
          <label>Skills You Plan to Learn</label>
          <textarea
            rows="3"
            value={plannedSkills}
            onChange={(e) => {
              setPlannedSkills(e.target.value);
              setResult(null);
            }}
            placeholder="Example: Excel, Statistics, Power BI"
          />
          <small>Enter multiple skills separated by commas.</small>
        </div>

        {error && <div className="sim-error">{error}</div>}

        <button
          type="submit"
          className="sim-run-button"
          disabled={loading || roles.length === 0}
        >
          {loading ? "Simulating Your Growth..." : "✦ Simulate Career Growth"}
        </button>
      </form>

      {result && (
        <div className="sim-results">
          <div className="sim-section-title">
            <span>02</span>
            <div>
              <h2>Your Growth Projection</h2>
              <p>
                Here is how your selected learning plan changes the comparison.
              </p>
            </div>
          </div>

          <div className="sim-score-grid">
            <div className="sim-score-card">
              <p>Current Career Fit</p>
              <h2>{result.current_match_score}%</h2>
              <span>Based on your existing resume skills</span>
            </div>

            <div className="sim-score-card sim-projected-card">
              <p>Projected Career Fit</p>
              <h2>{result.projected_match_score}%</h2>
              <span>After adding your planned skills</span>
            </div>

            <div className="sim-score-card sim-improvement-card">
              <p>Potential Improvement</p>
              <h2>
                {Number(result.improvement) > 0 ? "+" : ""}
                {result.improvement}%
              </h2>
              <span>Projected score difference</span>
            </div>
          </div>

          <div className="sim-chart-card">
            <div className="sim-card-heading">
              <h3>Career Growth Comparison</h3>
              <span>{result.target_role}</span>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 20, left: 0, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
                <Bar
                  dataKey="score"
                  name="Career Fit"
                  fill="#8064d8"
                  radius={[8, 8, 0, 0]}
                  barSize={75}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="sim-detail-grid">
            <div className="sim-detail-card">
              <h3>✦ Newly Matched Skills</h3>
              {result.newly_matched_skills?.length > 0 ? (
                <div className="sim-skill-list">
                  {result.newly_matched_skills.map((skill) => (
                    <span className="sim-skill-chip matched" key={skill}>
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>No new skill matches in this simulation.</p>
              )}
            </div>

            <div className="sim-detail-card">
              <h3>◎ Remaining Skill Gaps</h3>
              {result.remaining_missing_skills?.length > 0 ? (
                <div className="sim-skill-list">
                  {result.remaining_missing_skills.map((skill) => (
                    <span className="sim-skill-chip missing" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>No remaining skill gaps in this simulation.</p>
              )}
            </div>
          </div>

          <div className="sim-note">
            <strong>Simulation insight</strong>
            <p>
              {result.simulation_note ||
                "This is a hypothetical projection based on the skills selected."}
            </p>
            <small>
              A projected match does not mean these skills have been learned
              or that a job offer is guaranteed.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}

export default CareerSimulator;

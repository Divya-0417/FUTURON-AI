
import { useEffect, useState } from "react";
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

import API_URL from "./api";

function SkillGapAnalysis({ selectedRole, setSelectedRole }) {
  const [localRole, setLocalRole] = useState("");
  const [roles, setRoles] = useState([]);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Supports both shared App state and local state
  const activeRole = selectedRole ?? localRole;

  const updateRole = (role) => {
    if (typeof setSelectedRole === "function") {
      setSelectedRole(role);
    } else {
      setLocalRole(role);
    }
  };

  useEffect(() => {
    async function fetchRoles() {
      try {
        const response = await fetch(
          `${API_URL}/career-roles`
        );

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

  async function analyzeGap() {
    if (!activeRole) {
      setError("Please select a career role.");
      return;
    }

    if (!file) {
      setError("Please upload your resume PDF.");
      return;
    }

    const token = localStorage.getItem("futuron_access_token");

    if (!token) {
      setError("Please log in to analyze your career fit.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("target_role", activeRole);

      const response = await fetch(
        `${API_URL}/analyze-career-fit`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Skill gap analysis failed."
        );
      }

      setResult(data);

      if (data.target_role) {
        updateRole(data.target_role);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const careerFit = result?.career_fit || {};

  const matchedSkills = careerFit.matched_skills || [];
  const missingSkills = careerFit.missing_skills || [];
  const coreSkills = careerFit.missing_core_skills || [];
  const matchScore = careerFit.match_score ?? 0;

  const skillData = [
    { name: "Matched", value: matchedSkills.length },
    { name: "Missing", value: missingSkills.length },
  ].filter((item) => item.value > 0);

  const priorityData = [
    { name: "Matched", count: matchedSkills.length },
    { name: "Missing", count: missingSkills.length },
    { name: "Core Gaps", count: coreSkills.length },
  ];

  const COLORS = ["#20b486", "#ed7296"];

  return (
    <div className="gap-page">

      <div className="section-title">
        <h2>Skill Gap Intelligence</h2>
        <p>
          Discover the skills you already have and identify
          what you need to develop for your target career.
        </p>
      </div>

      {/* Analysis Setup */}

      <div className="gap-upload-card">

        <span className="career-profile-label">
          PERSONALIZED SKILL ANALYSIS
        </span>

        <h3>Analyze Your Skill Gap</h3>

        <p>
          Select your target career and upload your resume
          to discover your skill gaps.
        </p>

        <div className="gap-form-grid">

          <div className="gap-form-field">
            <label>Target Career</label>

            <select
              value={activeRole || ""}
              onChange={(event) => {
                updateRole(event.target.value);
                setResult(null);
                setError("");
              }}
              disabled={loadingRoles}
            >
              <option value="">
                {loadingRoles
                  ? "Loading careers..."
                  : "Select a career"}
              </option>

              {roles.map((role, index) => {
                const roleName =
                  typeof role === "string"
                    ? role
                    : role.role_name ||
                      role.name ||
                      role.title;

                if (!roleName) return null;

                return (
                  <option
                    key={role.id || roleName || index}
                    value={roleName}
                  >
                    {roleName}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="gap-form-field">
            <label>Upload Resume</label>

            <input
              type="file"
              accept=".pdf"
              onChange={(event) => {
                setFile(event.target.files?.[0] || null);
                setResult(null);
                setError("");
              }}
            />
          </div>

        </div>

        {file && (
          <p className="gap-file-name">
            Selected: {file.name}
          </p>
        )}

        <button
          className="career-fit-button"
          onClick={analyzeGap}
          disabled={loading || loadingRoles}
        >
          {loading
            ? "Analyzing Skills..."
            : "Analyze Skill Gap →"}
        </button>

        {error && (
          <p className="error-message">{error}</p>
        )}

      </div>

      {/* Analysis Results */}

      {result && (
        <div className="gap-results">

          <div className="gap-result-heading">
            <div>
              <span className="career-profile-label">
                YOUR ANALYSIS
              </span>

              <h3>{activeRole} Skill Gap Report</h3>

              <p>
                Your current skill profile compared with career requirements.
              </p>
            </div>
          </div>

          {/* Summary Cards */}

          <div className="gap-stats-grid">

            <div className="gap-stat-card">
              <span>SKILL OVERLAP</span>
              <h2>{matchScore}%</h2>
              <p>Career profile match</p>
            </div>

            <div className="gap-stat-card">
              <span>MATCHED SKILLS</span>
              <h2>{matchedSkills.length}</h2>
              <p>Skills identified in both profiles</p>
            </div>

            <div className="gap-stat-card">
              <span>SKILL GAPS</span>
              <h2>{missingSkills.length}</h2>
              <p>Skills to develop</p>
            </div>

            <div className="gap-stat-card">
              <span>CORE GAPS</span>
              <h2>{coreSkills.length}</h2>
              <p>High-priority missing skills</p>
            </div>

          </div>

          {/* Charts */}

          <div className="gap-chart-grid">

            <div className="gap-chart-card">
              <h3>Skill Gap Distribution</h3>
              <p>Matched versus missing skills</p>

              {skillData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={skillData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={55}
                      paddingAngle={4}
                      label
                    >
                      {skillData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p>No skill data available.</p>
              )}
            </div>

            <div className="gap-chart-card">
              <h3>Skill Gap Overview</h3>
              <p>Compare your skill categories</p>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={priorityData}
                  margin={{
                    top: 15,
                    right: 10,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar
                    dataKey="count"
                    fill="#8064d8"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>

          {/* Matched Skills */}

          <div className="gap-detail-card">

            <div className="gap-card-heading">
              <div>
                <h3>✓ Your Matched Skills</h3>
                <p>Skills already identified in your resume.</p>
              </div>

              <span className="gap-count">
                {matchedSkills.length}
              </span>
            </div>

            <div className="gap-skill-list">
              {matchedSkills.length > 0 ? (
                matchedSkills.map((skill, index) => (
                  <span
                    className="gap-matched-tag"
                    key={index}
                  >
                    ✓ {skill}
                  </span>
                ))
              ) : (
                <p>No matched skills found.</p>
              )}
            </div>

          </div>

          {/* Missing Skills */}

          <div className="gap-detail-card">

            <div className="gap-card-heading">
              <div>
                <h3>Skills to Develop</h3>
                <p>
                  Skills missing from your current resume profile.
                </p>
              </div>

              <span className="gap-count">
                {missingSkills.length}
              </span>
            </div>

            <div className="gap-skill-list">
              {missingSkills.length > 0 ? (
                missingSkills.map((skill, index) => (
                  <span
                    className="gap-missing-tag"
                    key={index}
                  >
                    + {skill}
                  </span>
                ))
              ) : (
                <p>No missing skills found.</p>
              )}
            </div>

          </div>

          {/* Priority Skills */}

          <div className="gap-detail-card priority-gap-card">

            <div className="gap-card-heading">
              <div>
                <h3>★ Priority Skills to Learn First</h3>
                <p>
                  Core requirements currently missing from your profile.
                </p>
              </div>

              <span className="gap-count">
                {coreSkills.length}
              </span>
            </div>

            <div className="gap-skill-list">
              {coreSkills.length > 0 ? (
                coreSkills.map((skill, index) => (
                  <span
                    className="gap-priority-tag"
                    key={index}
                  >
                    {index + 1}. {skill}
                  </span>
                ))
              ) : (
                <p>No missing core skills identified.</p>
              )}
            </div>

          </div>

          {/* Detected Skills */}

          {result.detected_skills?.length > 0 && (
            <div className="gap-detail-card">

              <h3>Skills Detected in Your Resume</h3>

              <p>
                Skills identified by the resume analysis system.
              </p>

              <div className="gap-skill-list">
                {result.detected_skills.map((skill, index) => (
                  <span
                    className="gap-matched-tag"
                    key={index}
                  >
                    {skill}
                  </span>
                ))}
              </div>

            </div>
          )}

          <p className="career-fit-disclaimer">
            {careerFit.score_note ||
              "This score measures skill overlap with the database career profile. It does not represent hiring probability or proven proficiency."}
          </p>

          {result.profile_saved && (
            <p className="career-fit-disclaimer">
              Your career profile has been saved successfully.
            </p>
          )}

        </div>
      )}

    </div>
  );
}

export default SkillGapAnalysis;

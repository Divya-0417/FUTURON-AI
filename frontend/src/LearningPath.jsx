
import { useEffect, useState } from "react";
import API_URL from "./api";

function getSavedRoadmap(roleName) {
  try {
    const saved = sessionStorage.getItem(`futuron_roadmap_${roleName}`);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function LearningPath({ roleName }) {
  const storageKey = `futuron_roadmap_${roleName}`;

  const [file, setFile] = useState(null);
  const [roadmap, setRoadmap] = useState(
    () => getSavedRoadmap(roleName)?.roadmap || null
  );
  const [detectedSkills, setDetectedSkills] = useState(
    () => getSavedRoadmap(roleName)?.detectedSkills || []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savingSkill, setSavingSkill] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    if (roadmap) {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({ roadmap, detectedSkills })
      );
    }
  }, [roadmap, detectedSkills, storageKey]);

  function getToken() {
    const token = localStorage.getItem("futuron_access_token");

    if (!token) {
      throw new Error("Please log in again to continue.");
    }

    return token;
  }

  async function handleUnauthorized(response) {
    if (response.status === 401) {
      localStorage.removeItem("futuron_access_token");
      localStorage.removeItem("futuron_student");
      window.location.href = "/login";
      return true;
    }

    return false;
  }

  async function generateRoadmap() {
    if (!file) {
      setError("Please upload your resume PDF first.");
      return;
    }

    setLoading(true);
    setError("");
    setSaveMessage("");

    try {
      const token = getToken();
      const formData = new FormData();

      formData.append("file", file);
      formData.append("target_role", roleName);

      const response = await fetch(
        `${API_URL}/generate-career-roadmap`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (await handleUnauthorized(response)) return;

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to generate roadmap.");
      }

      setRoadmap(data.career_roadmap);
      setDetectedSkills(data.detected_skills || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const stages = [
    {
      name: "Foundation",
      description: "Build the essential skills required for your career.",
      icon: "01",
    },
    {
      name: "Skill Development",
      description: "Develop practical skills and apply them to projects.",
      icon: "02",
    },
    {
      name: "Advanced Learning",
      description: "Strengthen your expertise with advanced skills.",
      icon: "03",
    },
  ];

  const roadmapData = roadmap?.roadmap || {};

  const allSkills = stages.flatMap((stage) =>
    (roadmapData[stage.name] || []).map((skill) => ({
      ...skill,
      stage: stage.name,
    }))
  );

  const totalSkills = allSkills.length;

  const completedSkills = allSkills.filter(
    (skill) =>
      skill.status === "Completed" || Number(skill.progress) >= 100
  ).length;

  const overallProgress =
    totalSkills > 0
      ? Math.round(
          allSkills.reduce(
            (total, skill) => total + Number(skill.progress || 0),
            0
          ) / totalSkills
        )
      : 0;

  function updateSkillLocally(skillName, newStatus, newProgress) {
    setRoadmap((previous) => {
      if (!previous) return previous;

      const updatedStages = { ...previous.roadmap };

      stages.forEach((stage) => {
        updatedStages[stage.name] = (
          updatedStages[stage.name] || []
        ).map((skill) =>
          skill.skill === skillName
            ? {
                ...skill,
                status: newStatus,
                progress: newProgress,
              }
            : skill
        );
      });

      return {
        ...previous,
        roadmap: updatedStages,
      };
    });
  }

  async function saveProgress(skill, status, progress) {
    setSavingSkill(skill.skill);
    setError("");
    setSaveMessage("");

    try {
      const token = getToken();
      const formData = new FormData();

      formData.append("target_role", roleName);
      formData.append("skill_name", skill.skill);
      formData.append("status", status);
      formData.append("progress_percentage", String(progress));

      const response = await fetch(
        `${API_URL}/update-skill-progress`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (await handleUnauthorized(response)) return;

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to save progress.");
      }

      updateSkillLocally(skill.skill, status, progress);

      setSaveMessage(`${skill.skill} progress saved successfully!`);
    } catch (err) {
      setError(err.message || "Failed to save progress.");
    } finally {
      setSavingSkill("");
    }
  }

  return (
    <div className="learning-path-container">
      <div className="learning-path-intro">
        <span className="career-profile-label">
          ADAPTIVE DEVELOPMENT
        </span>

        <h3>Your Personalized Learning Path</h3>

        <p>
          Build the skills required for your {roleName} career.
          Your roadmap is generated from your resume and the
          selected career profile.
        </p>

        <div className="learning-upload-area">
          <input
            type="file"
            accept=".pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setError("");
              setSaveMessage("");
            }}
          />

          {file && (
            <p className="learning-file-name">
              Selected: {file.name}
            </p>
          )}

          <button
            className="career-fit-button"
            onClick={generateRoadmap}
            disabled={loading}
          >
            {loading
              ? "Generating Roadmap..."
              : roadmap
              ? "Regenerate Learning Path"
              : "Generate My Learning Path"}
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}
      </div>

      {roadmap && (
        <div className="learning-roadmap-results">
          <div className="learning-progress-overview">
            <div>
              <span className="fit-result-label">
                OVERALL LEARNING PROGRESS
              </span>

              <h2>{overallProgress}%</h2>

              <p>
                {completedSkills} of {totalSkills} skills completed
              </p>
            </div>

            <div className="learning-progress-track">
              <div
                className="learning-progress-fill"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>

          <div className="learning-summary">
            <div>
              <span>Target Career</span>
              <h3>{roadmap.target_role || roleName}</h3>
            </div>

            <div>
              <span>Skills to Learn</span>
              <h3>
                {roadmap.total_skills_to_learn ?? totalSkills}
              </h3>
            </div>
          </div>

          {detectedSkills.length > 0 && (
            <div className="learning-detected-skills">
              <h3>Skills Detected in Your Resume</h3>

              <div className="fit-skill-list">
                {detectedSkills.map((skill, index) => (
                  <span className="fit-matched-skill" key={index}>
                    ✓ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {saveMessage && (
            <div className="learning-save-message">
              ✓ {saveMessage}
            </div>
          )}

          <div className="learning-stages">
            <div className="learning-section-heading">
              <h3>Your Learning Journey</h3>
              <p>
                Update your progress as you develop each skill.
              </p>
            </div>

            {stages.map((stage) => {
              const stageSkills = roadmapData[stage.name] || [];

              const stageCompleted = stageSkills.filter(
                (skill) =>
                  skill.status === "Completed" ||
                  Number(skill.progress) >= 100
              ).length;

              return (
                <div
                  className="learning-stage-card"
                  key={stage.name}
                >
                  <div className="learning-stage-heading">
                    <div className="learning-stage-number">
                      {stage.icon}
                    </div>

                    <div>
                      <h3>{stage.name}</h3>
                      <p>{stage.description}</p>
                    </div>

                    <span className="learning-stage-count">
                      {stageSkills.length} Skills
                    </span>
                  </div>

                  {stageSkills.length > 0 ? (
                    <div className="learning-skill-list">
                      {stageSkills.map((skill, index) => (
                        <SkillCard
                          skill={skill}
                          key={`${skill.skill}-${index}`}
                          saving={savingSkill === skill.skill}
                          onSave={saveProgress}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="learning-empty-stage">
                      No skills assigned to this stage yet.
                    </p>
                  )}

                  <p className="learning-stage-completion">
                    {stageCompleted} of {stageSkills.length} skills completed
                  </p>
                </div>
              );
            })}
          </div>

          <p className="career-fit-disclaimer">
            Learning durations are estimates. Skill progress is saved
            through your FUTURON AI backend.
          </p>
        </div>
      )}
    </div>
  );
}

function SkillCard({ skill, saving, onSave }) {
  const [status, setStatus] = useState(
    skill.status || "Not Started"
  );

  const [progress, setProgress] = useState(
    Number(skill.progress || 0)
  );

  function handleStatusChange(newStatus) {
    setStatus(newStatus);

    if (newStatus === "Completed") {
      setProgress(100);
    } else if (newStatus === "Not Started") {
      setProgress(0);
    } else if (progress === 0 || progress === 100) {
      setProgress(10);
    }
  }

  function handleProgressChange(value) {
    const newProgress = Number(value);
    setProgress(newProgress);

    if (newProgress === 0) {
      setStatus("Not Started");
    } else if (newProgress === 100) {
      setStatus("Completed");
    } else {
      setStatus("In Progress");
    }
  }

  return (
    <div className="learning-skill-card">
      <div className="learning-skill-top">
        <div>
          <h4>{skill.skill}</h4>

          <span className="learning-importance">
            {skill.importance || "Skill"}
          </span>
        </div>

        <span className="learning-skill-status">{status}</span>
      </div>

      <p className="learning-action">{skill.learning_action}</p>

      <div className="learning-skill-meta">
        <span>
          Target: {skill.target_proficiency || "Not specified"}
        </span>
        <span>
          Duration: {skill.estimated_duration || "Not specified"}
        </span>
      </div>

      <div className="learning-skill-progress">
        <div className="learning-skill-progress-heading">
          <span>Progress</span>
          <strong>{progress}%</strong>
        </div>

        <div className="learning-progress-track">
          <div
            className="learning-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="learning-edit-controls">
        <label className="learning-control-label">
          Update Status
        </label>

        <select
          value={status}
          onChange={(event) =>
            handleStatusChange(event.target.value)
          }
          disabled={saving}
        >
          <option>Not Started</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>

        <label className="learning-control-label">
          Progress: {progress}%
        </label>

        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={progress}
          onChange={(event) =>
            handleProgressChange(event.target.value)
          }
          disabled={saving}
        />

        <button
          className="learning-save-button"
          onClick={() => onSave(skill, status, progress)}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Progress"}
        </button>
      </div>

      {skill.milestone && (
        <div className="learning-milestone">
          <strong>Milestone</strong>
          <p>{skill.milestone}</p>
        </div>
      )}
    </div>
  );
}

export default LearningPath;

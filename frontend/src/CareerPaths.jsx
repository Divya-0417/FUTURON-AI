
import { useEffect, useState } from "react";
import API_URL from "./api";
import CareerFit from "./CareerFit";
import LearningPath from "./LearningPath";

function CareerPaths({ selectedRole, setSelectedRole }) {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [skillSearch, setSkillSearch] = useState("");
  const [importanceFilter, setImportanceFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("Overview");

  const [roleDetails, setRoleDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const tabs = [
    "Overview",
    "Required Skills",
    "My Career Fit",
    "Learning Path",
  ];

  // Fetch all career roles
  useEffect(() => {
    async function fetchCareerRoles() {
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
        setLoading(false);
      }
    }

    fetchCareerRoles();
  }, []);

  // Automatically load selected career
  useEffect(() => {
    if (!selectedRole) {
      setRoleDetails(null);
      setDetailLoading(false);
      setDetailError("");
      return;
    }

    const controller = new AbortController();

    async function fetchCareerDetails() {
      setRoleDetails(null);
      setDetailError("");
      setDetailLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/career-roles/${encodeURIComponent(selectedRole)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load this career profile.");
        }

        const data = await response.json();
        setRoleDetails(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setDetailError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      }
    }

    fetchCareerDetails();

    return () => controller.abort();
  }, [selectedRole]);

  // Open a career profile
  function openCareerProfile(roleName) {
    setSelectedRole(roleName);
    setSkillSearch("");
    setImportanceFilter("All");
    setActiveTab("Overview");
  }

  // Skill name
  function getSkillName(skill) {
    if (typeof skill === "string") {
      return skill.trim();
    }

    return (
      skill.skill_name ||
      skill.name ||
      skill.skill ||
      skill.title ||
      "Skill"
    );
  }

  // Normalize skills
  function normalizeSkills(data) {
    if (!Array.isArray(data)) return [];

    return data.flatMap((item) => {
      if (typeof item === "string") {
        return item
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean);
      }

      return [item];
    });
  }

  // Importance category
  function getImportance(skill) {
    if (typeof skill === "string") return "Other";

    const value = (
      skill.importance ||
      skill.priority ||
      skill.level ||
      ""
    ).toString().toLowerCase();

    if (value.includes("core")) return "Core";
    if (value.includes("important")) return "Important";
    if (value.includes("optional")) return "Optional";

    return "Other";
  }

  // Career profile
  if (selectedRole) {
    const skills = normalizeSkills(
      roleDetails?.skills ||
      roleDetails?.required_skills ||
      roleDetails?.role_skills ||
      roleDetails?.skill_requirements ||
      []
    );

    const filteredSkills = skills.filter((skill) => {
      const name = getSkillName(skill).toLowerCase();

      const matchesSearch = name.includes(
        skillSearch.toLowerCase()
      );

      const matchesImportance =
        importanceFilter === "All" ||
        getImportance(skill) === importanceFilter;

      return matchesSearch && matchesImportance;
    });

    const category =
      roleDetails?.category ||
      roleDetails?.domain ||
      "Technology";

    return (
      <div className="career-page">
        <button
          className="career-back"
          onClick={() => {
            setSelectedRole("");
            setRoleDetails(null);
            setSkillSearch("");
            setImportanceFilter("All");
            setActiveTab("Overview");
          }}
        >
          ← Back to Career Explorer
        </button>

        <div className="career-profile-header">
          <div className="career-profile-heading">
            <span className="career-profile-label">
              CAREER INTELLIGENCE
            </span>

            <h2>{selectedRole}</h2>

            <p>
              Explore this career, understand its skill requirements,
              and discover your next steps.
            </p>
          </div>

          <span className="career-domain-badge">
            {category}
          </span>
        </div>

        {detailLoading && (
          <div className="career-profile-panel">
            Loading career profile...
          </div>
        )}

        {detailError && (
          <p className="error-message">{detailError}</p>
        )}

        {roleDetails && (
          <>
            {/* Profile tabs */}
            <div className="career-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className={`career-tab ${
                    activeTab === tab ? "active" : ""
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === "Overview" && (
              <div className="career-overview">
                <div className="career-overview-card">
                  <span className="overview-card-label">
                    CAREER ROLE
                  </span>
                  <h3>{selectedRole}</h3>
                  <p>Your selected career profile</p>
                </div>

                <div className="career-overview-card">
                  <span className="overview-card-label">
                    DOMAIN
                  </span>
                  <h3>{category}</h3>
                  <p>Career specialization</p>
                </div>

                <div className="career-overview-card">
                  <span className="overview-card-label">
                    SKILL PROFILE
                  </span>
                  <h3>{skills.length} Skills</h3>
                  <p>Skills mapped to this career</p>
                </div>

                <div className="career-overview-main">
                  <h3>About This Career</h3>

                  <p>
                    Explore the capabilities associated with{" "}
                    <strong>{selectedRole}</strong>. Understand
                    the skills involved, evaluate your current
                    profile, and identify areas to develop for
                    your career journey.
                  </p>

                  <div className="overview-action">
                    <span>
                      Start by exploring the skill profile.
                    </span>

                    <button
                      onClick={() => setActiveTab("Required Skills")}
                    >
                      Explore Skills →
                    </button>
                  </div>
                </div>

                <div className="career-overview-main">
                  <h3>Career Exploration Guide</h3>

                  <div className="career-guide-list">
                    <div className="career-guide-item">
                      <span>01</span>
                      <div>
                        <strong>Understand the role</strong>
                        <p>
                          Explore what skills are associated
                          with this career.
                        </p>
                      </div>
                    </div>

                    <div className="career-guide-item">
                      <span>02</span>
                      <div>
                        <strong>Evaluate your skills</strong>
                        <p>
                          Compare your existing knowledge with
                          the career requirements.
                        </p>
                      </div>
                    </div>

                    <div className="career-guide-item">
                      <span>03</span>
                      <div>
                        <strong>Build your roadmap</strong>
                        <p>
                          Identify what to learn next and
                          track your development.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Required Skills */}
            {activeTab === "Required Skills" && (
              <div className="career-profile-panel">
                <div className="career-tab-heading">
                  <div>
                    <h3>Skill Intelligence</h3>
                    <p>
                      Explore and filter skills associated
                      with this career.
                    </p>
                  </div>

                  <span className="skill-total">
                    {skills.length} Skills
                  </span>
                </div>

                <input
                  type="text"
                  className="skill-search"
                  placeholder="Search for a skill..."
                  value={skillSearch}
                  onChange={(event) =>
                    setSkillSearch(event.target.value)
                  }
                />

                <div className="skill-filters">
                  {["All", "Core", "Important", "Optional"].map(
                    (filter) => (
                      <button
                        key={filter}
                        className={`skill-filter ${
                          importanceFilter === filter
                            ? "selected"
                            : ""
                        }`}
                        onClick={() => setImportanceFilter(filter)}
                      >
                        {filter}
                      </button>
                    )
                  )}
                </div>

                <p className="skill-result-count">
                  Showing {filteredSkills.length} of {skills.length} skills
                </p>

                <div className="career-skill-list">
                  {filteredSkills.length > 0 ? (
                    filteredSkills.map((skill, index) => (
                      <div
                        className="career-skill-tag"
                        key={index}
                      >
                        <span>{getSkillName(skill)}</span>
                        <small>{getImportance(skill)}</small>
                      </div>
                    ))
                  ) : (
                    <p>No matching skills found.</p>
                  )}
                </div>
              </div>
            )}

            {/* My Career Fit */}
            {activeTab === "My Career Fit" && (
              <CareerFit roleName={selectedRole} />
            )}

            {/* Learning Path */}
            {activeTab === "Learning Path" && (
              <LearningPath roleName={selectedRole} />
            )}
          </>
        )}
      </div>
    );
  }

  // Career explorer
  return (
    <div className="career-page">
      <div className="section-title">
        <h2>Explore Career Paths</h2>
        <p>
          Discover career opportunities across different
          technology domains.
        </p>
      </div>

      {loading && <p>Loading career opportunities...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="career-count">
            <h2>{roles.length}</h2>
            <p>Career Roles Available</p>
          </div>

          <div className="career-grid">
            {roles.map((role, index) => {
              const roleName =
                typeof role === "string"
                  ? role
                  : role.role_name ||
                    role.name ||
                    role.title ||
                    "Career Role";

              const category =
                typeof role === "object"
                  ? role.category ||
                    role.domain ||
                    "Technology"
                  : "Technology";

              return (
                <div
                  className="career-card"
                  key={role.id || roleName || index}
                >
                  <span className="career-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h3>{roleName}</h3>

                  <p>{category}</p>

                  <button
                    className="career-explore"
                    onClick={() => openCareerProfile(roleName)}
                  >
                    Explore career →
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default CareerPaths;

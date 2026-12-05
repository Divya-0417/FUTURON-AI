
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LearningPath from "./LearningPath";
import API_URL from "./api";

function LearningRoadmap({ selectedRole, setSelectedRole }) {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        setLoading(false);
      }
    }

    fetchRoles();
  }, []);

  const getRoleName = (role) =>
    typeof role === "string"
      ? role
      : role.role_name || role.name || role.title || "";

  return (
    <div className="roadmap-page">
      <button
        className="career-back"
        onClick={() => {
          if (selectedRole) {
            setSelectedRole("");
          } else {
            navigate("/dashboard");
          }
        }}
      >
        ← {selectedRole ? "Back to Career Selection" : "Back to Dashboard"}
      </button>

      {!selectedRole ? (
        <>
          <div className="section-title">
            <h2>Your Personalized Learning Roadmap</h2>
            <p>
              Choose your career goal and discover the skills
              you need to develop step by step.
            </p>
          </div>

          <div className="roadmap-selection-banner">
            <span>✦ CAREER DEVELOPMENT</span>
            <h2>Build your future, one skill at a time.</h2>
            <p>
              Explore a structured learning path based on
              your selected career direction.
            </p>
          </div>

          {loading && <p>Loading career options...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && (
            <>
              <div className="career-count">
                <h2>{roles.length}</h2>
                <p>Career Paths Available</p>
              </div>

              <div className="career-grid">
                {roles.map((role, index) => {
                  const roleName = getRoleName(role);

                  const category =
                    typeof role === "object"
                      ? role.category || role.domain || "Technology"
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
                        onClick={() => setSelectedRole(roleName)}
                      >
                        Build Learning Roadmap →
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      ) : (
        <div>
          <div className="section-title">
            <h2>{selectedRole} Learning Roadmap</h2>
            <p>
              Discover your skill priorities and build your
              learning journey.
            </p>
          </div>

          <LearningPath roleName={selectedRole} />
        </div>
      )}
    </div>
  );
}

export default LearningRoadmap;

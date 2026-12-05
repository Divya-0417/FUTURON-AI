
import { useState } from "react";
import API_URL from "./api";

function CareerFit({ roleName }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [aiGuidance, setAiGuidance] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  async function analyzeCareerFit() {
    if (!file) {
      setError("Please upload your resume PDF first.");
      return;
    }

    const token = localStorage.getItem("futuron_access_token");

    if (!token) {
      setError("Please log in again to analyze your career fit.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setAiGuidance("");
    setAiError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("target_role", roleName);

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

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Your login session is invalid or expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(data.detail || "Career analysis failed.");
      }

      setResult(data);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function getAIGuidance() {
    if (!result) {
      setAiError("Please analyze your resume first.");
      return;
    }

    const token = localStorage.getItem("futuron_access_token");

    if (!token) {
      setAiError("Please log in again to use AI Career Guidance.");
      return;
    }

    setAiLoading(true);
    setAiError("");
    setAiGuidance("");

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      180000
    );

    try {
      const careerFit = result.career_fit || {};

      const response = await fetch(
        `${API_URL}/ai-career-guidance`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            target_role: roleName,
            matched_skills: careerFit.matched_skills || [],
            missing_skills: careerFit.missing_skills || [],
            career_goal: `Become a placement-ready ${roleName}`,
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        throw new Error("Your login session is invalid or expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(
          data.detail || `AI request failed with status ${response.status}.`
        );
      }

      if (!data.ai_guidance) {
        throw new Error("AI returned an empty response. Please try again.");
      }

      setAiGuidance(data.ai_guidance);

    } catch (err) {
      if (err.name === "AbortError") {
        setAiError("AI is taking longer than expected. Please try again.");
      } else {
        setAiError(err.message || "AI request failed. Please try again.");
      }
    } finally {
      clearTimeout(timeoutId);
      setAiLoading(false);
    }
  }

  const careerFit = result?.career_fit || {};

  const matchedSkills = careerFit.matched_skills || [];
  const missingSkills = careerFit.missing_skills || [];
  const matchScore = careerFit.match_score ?? 0;

  return (
    <div className="career-fit-container">
      <div className="career-fit-upload">
        <span className="career-profile-label">
          PERSONALIZED ANALYSIS
        </span>

        <h3>Discover Your Career Fit</h3>

        <p>
          Upload your resume to compare your current skills
          against the requirements of the {roleName} career.
        </p>

        <input
          type="file"
          accept=".pdf"
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
            setResult(null);
            setAiGuidance("");
            setAiError("");
            setError("");
          }}
        />

        {file && (
          <p className="career-fit-file">
            Selected: {file.name}
          </p>
        )}

        <button
          className="career-fit-button"
          onClick={analyzeCareerFit}
          disabled={loading}
        >
          {loading ? "Analyzing Resume..." : "Analyze Career Fit"}
        </button>

        {error && <p className="error-message">{error}</p>}
      </div>

      {result && (
        <div className="career-fit-results">
          <h3>Career Skill Match</h3>

          <div className="career-fit-score-card">
            <span>SKILL OVERLAP SCORE</span>
            <h2>{matchScore}%</h2>
            <p>
              Your skill overlap with the {roleName} career profile
            </p>
          </div>

          <div className="career-fit-result-grid">
            <div className="career-fit-result-card">
              <span className="fit-result-label">MATCHED SKILLS</span>
              <h2>{matchedSkills.length}</h2>

              {matchedSkills.length > 0 ? (
                <div className="fit-skill-list">
                  {matchedSkills.map((skill, index) => (
                    <span className="fit-matched-skill" key={index}>
                      ✓ {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>No matched skills returned.</p>
              )}
            </div>

            <div className="career-fit-result-card">
              <span className="fit-result-label">SKILLS TO DEVELOP</span>
              <h2>{missingSkills.length}</h2>

              {missingSkills.length > 0 ? (
                <div className="fit-skill-list">
                  {missingSkills.map((skill, index) => (
                    <span className="fit-missing-skill" key={index}>
                      + {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p>No missing skills returned.</p>
              )}
            </div>
          </div>

          {careerFit.missing_core_skills?.length > 0 && (
            <div className="career-fit-result-card">
              <span className="fit-result-label">
                PRIORITY CORE SKILLS
              </span>
              <h2>{careerFit.missing_core_skills.length}</h2>

              <div className="fit-skill-list">
                {careerFit.missing_core_skills.map((skill, index) => (
                  <span className="fit-missing-skill" key={index}>
                    ★ {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.detected_skills?.length > 0 && (
            <div className="career-fit-result-card">
              <span className="fit-result-label">
                SKILLS DETECTED IN YOUR RESUME
              </span>

              <div className="fit-skill-list">
                {result.detected_skills.map((skill, index) => (
                  <span className="fit-matched-skill" key={index}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="career-fit-disclaimer">
            {careerFit.score_note ||
              "This score measures skill overlap with the database career profile. It is not a hiring probability or a complete job-readiness score."}
          </p>

          <div className="career-fit-result-card">
            <span className="fit-result-label">
              FUTURON AI CAREER MENTOR
            </span>

            <h3>Get Personalized AI Guidance</h3>

            <p>
              Get AI-powered advice based on your matched skills,
              skill gaps, and career goal.
            </p>

            <button
              className="career-fit-button"
              onClick={getAIGuidance}
              disabled={aiLoading}
            >
              {aiLoading
                ? "FUTURON AI is thinking..."
                : "✨ Get AI Career Guidance"}
            </button>

            {aiLoading && (
              <p>
                FUTURON AI is analyzing your career profile.
                Local AI may take a little longer for its first response.
                Please wait...
              </p>
            )}

            {aiError && (
              <p className="error-message">{aiError}</p>
            )}

            {aiGuidance && (
              <div className="career-fit-result-card">
                <h3>🤖 FUTURON AI Career Advice</h3>

                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
                  {aiGuidance}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CareerFit;

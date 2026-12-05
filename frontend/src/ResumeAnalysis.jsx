
import { useState } from "react";
import API_URL from "./api";

function ResumeAnalysis() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!file) {
      setError("Please select a resume PDF first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${API_URL}/analyze-resume`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume analysis failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="resume-page">
      <div className="section-title">
        <h2>Resume Intelligence</h2>
        <p>Upload your resume and let FUTURON AI understand your profile.</p>
      </div>

      <div className="panel">
        <h2>Upload Your Resume</h2>
        <p>Select your resume in PDF format to begin the analysis.</p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => {
            setFile(event.target.files[0]);
            setResult(null);
            setError("");
          }}
        />

        {file && <p>Selected file: {file.name}</p>}

        <button
          className="primary-button"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? "Analysing..." : "Analyse My Resume"}
        </button>

        {error && <p className="error-message">{error}</p>}
      </div>

      {result && (
        <div className="panel">
          <h2>Analysis Results</h2>

          <h3>Skills Identified</h3>
          <div className="skill-list">
            {result.skills?.length
              ? result.skills.map((skill) => (
                  <span className="skill-tag" key={skill}>
                    {skill}
                  </span>
                ))
              : "No skills identified."}
          </div>

          <h3>Resume Sections</h3>

          {Object.entries(result.resume_sections || {}).map(
            ([section, content]) => (
              <div className="resume-section" key={section}>
                <h4>{section.replaceAll("_", " ")}</h4>
                <p>{content || "Not identified"}</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default ResumeAnalysis;

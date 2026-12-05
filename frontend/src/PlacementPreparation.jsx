
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const preparationTracks = [
  {
    id: "aptitude",
    title: "Aptitude Practice",
    icon: "🧠",
    description: "Build speed and accuracy for placement aptitude tests.",
    topics: [
      "Quantitative Aptitude",
      "Logical Reasoning",
      "Verbal Ability",
    ],
    color: "purple",
  },
  {
    id: "technical",
    title: "Technical Preparation",
    icon: "💻",
    description:
      "Strengthen programming, problem-solving and computer science fundamentals.",
    topics: [
      "Programming Languages",
      "Data Structures and Algorithms",
      "Database Management",
      "Computer Science Fundamentals",
      "Web Development",
      "Data and Emerging Technologies",
    ],
    color: "blue",
  },
  {
    id: "progress",
    title: "Placement Progress",
    icon: "📈",
    description:
      "Monitor your preparation and identify areas to improve.",
    topics: ["Practice History", "Performance", "Readiness"],
    color: "orange",
  },
];

function PlacementPreparation() {
  const [activeTrack, setActiveTrack] = useState("aptitude");
  const navigate = useNavigate();

  const selectedTrack = preparationTracks.find(
    (track) => track.id === activeTrack
  );

  return (
    <div className="placement-page">
      <div className="placement-heading">
        <div>
          <p className="placement-eyebrow">YOUR PLACEMENT JOURNEY</p>
          <h1>Placement Preparation</h1>
          <p>
            Practice smarter, strengthen your skills, and get ready for your
            dream career.
          </p>
        </div>
        <div className="placement-heading-icon">✦</div>
      </div>

      <div className="placement-welcome">
        <div>
          <span className="placement-welcome-label">
            FUTURON CAREER ZONE
          </span>
          <h2>Your next opportunity starts with preparation.</h2>
          <p>
            Choose a preparation track and start building your placement
            readiness one step at a time.
          </p>
        </div>
        <div className="placement-welcome-icon">🚀</div>
      </div>

      <div className="placement-section-heading">
        <div>
          <h2>Preparation Tracks</h2>
          <p>Choose an area to explore.</p>
        </div>
        <span>03 TRACKS</span>
      </div>

      <div className="placement-track-grid">
        {preparationTracks.map((track) => (
          <button
            key={track.id}
            className={`placement-track-card ${track.color} ${
              activeTrack === track.id ? "selected" : ""
            }`}
            onClick={() => setActiveTrack(track.id)}
          >
            <div className="placement-track-top">
              <span className="placement-track-icon">{track.icon}</span>
              <span className="placement-track-arrow">↗</span>
            </div>

            <h3>{track.title}</h3>
            <p>{track.description}</p>

            <div className="placement-topic-preview">
              {track.topics.slice(0, 3).map((topic) => (
                <span key={topic}>{topic}</span>
              ))}
            </div>

            <div className="placement-explore">
              Explore track <span>→</span>
            </div>
          </button>
        ))}
      </div>

      <div className="placement-selected-panel">
        <div className="placement-selected-header">
          <div>
            <span>SELECTED TRACK</span>
            <h2>{selectedTrack.title}</h2>
            <p>{selectedTrack.description}</p>
          </div>
          <div className="placement-selected-icon">
            {selectedTrack.icon}
          </div>
        </div>

        <h3>Available Topics</h3>

        <div className="placement-topic-list">
          {selectedTrack.topics.map((topic, index) => (
            <div className="placement-topic-item" key={topic}>
              <span className="placement-topic-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <strong>{topic}</strong>
              <span className="placement-topic-arrow">→</span>
            </div>
          ))}
        </div>

        {activeTrack === "aptitude" ? (
          <div className="placement-start-section">
            <p>
              Explore all important placement aptitude topics,
              organised into three learning areas and difficulty levels.
            </p>
            <button
              className="placement-start-button"
              onClick={() =>
                navigate("/placement-preparation/aptitude")
              }
            >
              Explore Aptitude Topics →
            </button>
          </div>
        ) : activeTrack === "technical" ? (
          <div className="placement-start-section">
            <p>
              Explore essential programming languages, DSA, databases,
              computer science concepts and modern technologies.
            </p>
            <button
              className="placement-start-button"
              onClick={() =>
                navigate("/placement-preparation/technical")
              }
            >
              Explore Technical Topics →
            </button>
          </div>
        ) : (
          <div className="placement-start-section">
            <p>
              Track your practice history, analyse your performance
              and understand your placement preparation progress.
            </p>
            <button
              className="placement-start-button"
              onClick={() =>
                navigate("/placement-preparation/progress")
              }
            >
              Open Progress Tracker →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PlacementPreparation;

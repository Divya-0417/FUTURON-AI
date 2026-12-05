
import { useMemo, useState } from "react";

const aptitudeData = {
  "Quantitative Aptitude": [
    ["Number System", "Understand integers, factors, multiples and number properties.", "Beginner"],
    ["Divisibility Rules", "Apply divisibility tests for different numbers.", "Beginner"],
    ["HCF and LCM", "Solve problems involving common factors and multiples.", "Beginner"],
    ["Simplification and Approximation", "Work with BODMAS, fractions, decimals and approximations.", "Beginner"],
    ["Percentages", "Calculate percentage changes, comparisons and applications.", "Beginner"],
    ["Ratio and Proportion", "Solve direct, inverse and combined ratio problems.", "Beginner"],
    ["Averages", "Calculate averages and solve missing-value problems.", "Beginner"],
    ["Profit, Loss and Discount", "Understand cost price, selling price, profit and discounts.", "Intermediate"],
    ["Simple and Compound Interest", "Calculate interest, amount and growth over time.", "Intermediate"],
    ["Partnership", "Solve investment and profit-sharing problems.", "Intermediate"],
    ["Mixtures and Alligation", "Solve concentration and mixture problems.", "Intermediate"],
    ["Problems on Ages", "Solve present, past and future age relationships.", "Beginner"],
    ["Time and Work", "Calculate work efficiency, combined work and completion time.", "Intermediate"],
    ["Pipes and Cisterns", "Solve problems involving filling and emptying tanks.", "Intermediate"],
    ["Work and Wages", "Calculate wages based on work and efficiency.", "Intermediate"],
    ["Time, Speed and Distance", "Understand speed, distance and time relationships.", "Intermediate"],
    ["Problems on Trains", "Solve train crossing and relative speed problems.", "Intermediate"],
    ["Boats and Streams", "Calculate upstream, downstream and stream speeds.", "Intermediate"],
    ["Permutations and Combinations", "Understand arrangements and selections.", "Advanced"],
    ["Probability", "Calculate the likelihood of events and outcomes.", "Intermediate"],
    ["Algebra and Linear Equations", "Solve equations and basic algebraic problems.", "Intermediate"],
    ["Progressions (AP and GP)", "Understand arithmetic and geometric sequences.", "Intermediate"],
    ["Geometry", "Learn angles, triangles, circles and geometric properties.", "Intermediate"],
    ["Mensuration", "Calculate area, perimeter, surface area and volume.", "Intermediate"],
    ["Data Interpretation", "Analyse tables, bar graphs, pie charts and line graphs.", "Intermediate"],
    ["Data Sufficiency", "Determine whether given information is enough to solve a problem.", "Advanced"]
  ],

  "Logical Reasoning": [
    ["Number and Alphabet Series", "Identify patterns and missing terms in sequences.", "Beginner"],
    ["Coding and Decoding", "Understand letter, number and symbol coding patterns.", "Beginner"],
    ["Analogy", "Identify relationships between words, numbers and objects.", "Beginner"],
    ["Classification", "Find the item that does not belong to a group.", "Beginner"],
    ["Blood Relations", "Solve family relationship problems.", "Beginner"],
    ["Direction Sense", "Understand directions, turns and distances.", "Beginner"],
    ["Ranking and Ordering", "Solve position, rank and arrangement problems.", "Beginner"],
    ["Seating Arrangements", "Solve linear and circular seating problems.", "Intermediate"],
    ["Logical Puzzles", "Solve multi-condition reasoning problems.", "Advanced"],
    ["Syllogisms", "Draw logical conclusions from given statements.", "Intermediate"],
    ["Venn Diagrams", "Understand relationships between groups and sets.", "Beginner"],
    ["Statement and Conclusion", "Evaluate conclusions based on given information.", "Intermediate"],
    ["Statement and Assumption", "Identify assumptions behind statements.", "Intermediate"],
    ["Cause and Effect", "Identify logical connections between events.", "Intermediate"],
    ["Clocks", "Solve problems involving clock hands and angles.", "Intermediate"],
    ["Calendars", "Calculate days, dates and odd days.", "Intermediate"],
    ["Non-Verbal Reasoning", "Identify visual patterns, figures and sequences.", "Intermediate"],
    ["Input and Output", "Identify patterns in step-by-step rearrangements.", "Advanced"]
  ],

  "Verbal Ability": [
    ["Parts of Speech", "Understand nouns, verbs, adjectives and other word classes.", "Beginner"],
    ["Tenses", "Use present, past and future tense correctly.", "Beginner"],
    ["Subject-Verb Agreement", "Match subjects and verbs correctly.", "Beginner"],
    ["Articles and Prepositions", "Use articles and prepositions accurately.", "Beginner"],
    ["Error Spotting", "Identify grammatical errors in sentences.", "Intermediate"],
    ["Sentence Correction", "Improve sentence structure and grammar.", "Intermediate"],
    ["Sentence Completion", "Choose suitable words to complete sentences.", "Intermediate"],
    ["Fill in the Blanks", "Select appropriate words based on context.", "Beginner"],
    ["Synonyms and Antonyms", "Understand words with similar and opposite meanings.", "Beginner"],
    ["Vocabulary", "Build word knowledge and improve usage.", "Beginner"],
    ["Idioms and Phrases", "Understand common expressions and their meanings.", "Intermediate"],
    ["One-Word Substitution", "Replace phrases with appropriate single words.", "Intermediate"],
    ["Para Jumbles", "Arrange sentences into a meaningful paragraph.", "Intermediate"],
    ["Reading Comprehension", "Understand passages and answer questions accurately.", "Intermediate"],
    ["Cloze Test", "Complete passages using context and grammar.", "Intermediate"],
    ["Critical Reasoning", "Evaluate arguments, assumptions and conclusions.", "Advanced"]
  ]
};

const categoryDetails = {
  "Quantitative Aptitude": {
    icon: "🔢",
    description: "Numbers, calculations and mathematical problem-solving.",
    color: "quant",
  },
  "Logical Reasoning": {
    icon: "🧩",
    description: "Patterns, analytical thinking and logical decisions.",
    color: "logical",
  },
  "Verbal Ability": {
    icon: "📖",
    description: "Grammar, vocabulary and language comprehension.",
    color: "verbal",
  },
};

const levels = ["All Levels", "Beginner", "Intermediate", "Advanced"];

function AptitudePractice({ onBack }) {
  const [activeCategory, setActiveCategory] = useState("Quantitative Aptitude");
  const [activeLevel, setActiveLevel] = useState("All Levels");
  const [search, setSearch] = useState("");

  const topics = aptitudeData[activeCategory];

  const totalTopics = Object.values(aptitudeData).reduce(
    (sum, items) => sum + items.length,
    0
  );

  const filteredTopics = useMemo(() => {
    return topics.filter(([name, description, level]) => {
      const matchesSearch =
        name.toLowerCase().includes(search.toLowerCase()) ||
        description.toLowerCase().includes(search.toLowerCase());

      const matchesLevel =
        activeLevel === "All Levels" || level === activeLevel;

      return matchesSearch && matchesLevel;
    });
  }, [topics, search, activeLevel]);

  return (
    <div className="aptitude-v2">
      <button className="aptitude-v2-back" onClick={onBack}>
        <span>←</span> Back to Placement Preparation
      </button>

      <div className="aptitude-v2-hero">
        <div>
          <span className="aptitude-v2-eyebrow">
            FUTURON CAREER ZONE / PLACEMENT READINESS
          </span>
          <h1>Aptitude Preparation</h1>
          <p>
            Strengthen your fundamentals with a structured learning
            collection of important placement aptitude topics.
          </p>
        </div>
        <div className="aptitude-v2-hero-icon">🧠</div>
      </div>

      <div className="aptitude-v2-stats">
        <div className="aptitude-v2-stat">
          <span className="aptitude-v2-stat-icon">📚</span>
          <div>
            <strong>{totalTopics}</strong>
            <span>Important Topics</span>
          </div>
        </div>

        <div className="aptitude-v2-stat">
          <span className="aptitude-v2-stat-icon">🎯</span>
          <div>
            <strong>03</strong>
            <span>Learning Areas</span>
          </div>
        </div>

        <div className="aptitude-v2-stat">
          <span className="aptitude-v2-stat-icon">📈</span>
          <div>
            <strong>03</strong>
            <span>Difficulty Levels</span>
          </div>
        </div>
      </div>

      <div className="aptitude-v2-section-heading">
        <div>
          <span>STEP 01</span>
          <h2>Choose Your Learning Area</h2>
          <p>Select a category to explore its important topics.</p>
        </div>
      </div>

      <div className="aptitude-v2-categories">
        {Object.entries(aptitudeData).map(([category, items]) => {
          const details = categoryDetails[category];
          const selected = activeCategory === category;

          return (
            <button
              key={category}
              className={`aptitude-v2-category ${details.color} ${
                selected ? "selected" : ""
              }`}
              onClick={() => {
                setActiveCategory(category);
                setActiveLevel("All Levels");
                setSearch("");
              }}
            >
              <div className="aptitude-v2-category-top">
                <span className="aptitude-v2-category-icon">
                  {details.icon}
                </span>
                <span className="aptitude-v2-category-count">
                  {items.length} Topics
                </span>
              </div>

              <h3>{category}</h3>
              <p>{details.description}</p>

              <span className="aptitude-v2-category-action">
                {selected ? "Currently Exploring ✓" : "Explore Topics →"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="aptitude-v2-content">
        <div className="aptitude-v2-content-heading">
          <div>
            <span>STEP 02 / EXPLORE CONCEPTS</span>
            <h2>
              {categoryDetails[activeCategory].icon} {activeCategory}
            </h2>
            <p>
              Browse the concepts and focus on one topic at a time.
            </p>
          </div>

          <div className="aptitude-v2-visible-count">
            <strong>{filteredTopics.length}</strong>
            <span>Topics Found</span>
          </div>
        </div>

        <div className="aptitude-v2-toolbar">
          <div className="aptitude-v2-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search a topic..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")}>Clear</button>
            )}
          </div>

          <div className="aptitude-v2-filters">
            {levels.map((level) => (
              <button
                key={level}
                className={activeLevel === level ? "active" : ""}
                onClick={() => setActiveLevel(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {filteredTopics.length > 0 ? (
          <div className="aptitude-v2-topic-grid">
            {filteredTopics.map(([name, description, level], index) => (
              <article className="aptitude-v2-topic-card" key={name}>
                <div className="aptitude-v2-topic-top">
                  <span className="aptitude-v2-topic-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className={`aptitude-v2-level ${level.toLowerCase()}`}>
                    {level}
                  </span>
                </div>

                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="aptitude-v2-empty">
            <span>🔎</span>
            <h3>No topics found</h3>
            <p>Try another search term or difficulty level.</p>
            <button
              onClick={() => {
                setSearch("");
                setActiveLevel("All Levels");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      <div className="aptitude-v2-tip">
        <span>💡</span>
        <div>
          <strong>Your preparation strategy</strong>
          <p>
            Begin with foundational concepts, practise them consistently
            and gradually move towards intermediate and advanced topics.
            Understanding the concept is more important than memorising
            answers.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AptitudePractice;

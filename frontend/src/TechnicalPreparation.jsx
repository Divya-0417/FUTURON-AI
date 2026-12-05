
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const technicalData = [
  {
    category: "Programming",
    icon: "💻",
    topics: [
      "Variables and Data Types",
      "Operators and Expressions",
      "Conditional Statements",
      "Loops and Iterations",
      "Functions and Recursion",
      "Arrays and Strings",
      "Pointers and Memory Basics",
      "Exception Handling",
      "File Handling",
      "Time and Space Complexity",
    ],
  },
  {
    category: "DSA",
    icon: "🧩",
    topics: [
      "Arrays",
      "Strings",
      "Linked Lists",
      "Stacks",
      "Queues",
      "Hashing",
      "Searching Algorithms",
      "Sorting Algorithms",
      "Binary Trees and BST",
      "Tree Traversals",
      "Graphs",
      "BFS and DFS",
      "Greedy Algorithms",
      "Dynamic Programming Basics",
    ],
  },
  {
    category: "DBMS & SQL",
    icon: "🗄️",
    topics: [
      "Database Fundamentals",
      "Relational Database Concepts",
      "Primary and Foreign Keys",
      "Candidate and Composite Keys",
      "Normalization",
      "SQL SELECT Queries",
      "WHERE, GROUP BY and HAVING",
      "SQL Joins",
      "Subqueries",
      "Aggregate Functions",
      "Views and Indexes",
      "Transactions and ACID Properties",
    ],
  },
  {
    category: "Operating Systems",
    icon: "⚙️",
    topics: [
      "Operating System Fundamentals",
      "Process and Thread",
      "Process Scheduling",
      "CPU Scheduling Algorithms",
      "Process Synchronization",
      "Deadlocks",
      "Memory Management",
      "Paging and Segmentation",
      "Virtual Memory",
      "File Systems",
    ],
  },
  {
    category: "Computer Networks",
    icon: "🌐",
    topics: [
      "Network Fundamentals",
      "OSI Model",
      "TCP/IP Model",
      "TCP vs UDP",
      "IP Addressing",
      "DNS and DHCP",
      "HTTP and HTTPS",
      "Network Devices",
      "Routing and Switching",
      "Client-Server Architecture",
    ],
  },
  {
    category: "OOP Concepts",
    icon: "🧱",
    topics: [
      "Classes and Objects",
      "Encapsulation",
      "Abstraction",
      "Inheritance",
      "Polymorphism",
      "Method Overloading",
      "Method Overriding",
      "Constructors",
      "Access Modifiers",
      "Interfaces and Abstract Classes",
    ],
  },
  {
    category: "Web Development",
    icon: "🌍",
    topics: [
      "HTML Fundamentals",
      "CSS Fundamentals",
      "JavaScript Basics",
      "DOM Manipulation",
      "Events and Event Handling",
      "Responsive Web Design",
      "Frontend and Backend",
      "REST APIs",
      "HTTP Methods and Status Codes",
      "JSON",
    ],
  },
];

function TechnicalPreparation() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("Programming");
  const [search, setSearch] = useState("");

  const selectedCategory = technicalData.find(
    (item) => item.category === activeCategory
  );

  const filteredTopics = selectedCategory.topics.filter((topic) =>
    topic.toLowerCase().includes(search.toLowerCase())
  );

  const totalTopics = technicalData.reduce(
    (total, item) => total + item.topics.length,
    0
  );

  return (
    <div className="aptitude-page">
      <div className="aptitude-header">
        <button
          className="aptitude-back-button"
          onClick={() => navigate("/placement-preparation")}
        >
          ← Back
        </button>

        <p className="aptitude-eyebrow">FUTURON CAREER ZONE</p>

        <h1>Technical Preparation</h1>

        <p>
          Build strong technical foundations for campus placements
          with carefully organised important concepts.
        </p>

        <div className="aptitude-stats">
          <div>
            <strong>{totalTopics}</strong>
            <span>Important Topics</span>
          </div>

          <div>
            <strong>{technicalData.length}</strong>
            <span>Core Subjects</span>
          </div>

          <div>
            <strong>7</strong>
            <span>Learning Areas</span>
          </div>
        </div>
      </div>

      <div className="aptitude-layout">
        <aside className="aptitude-categories">
          <h3>Technical Subjects</h3>

          {technicalData.map((item) => (
            <button
              key={item.category}
              className={
                activeCategory === item.category ? "active" : ""
              }
              onClick={() => {
                setActiveCategory(item.category);
                setSearch("");
              }}
            >
              <span>{item.icon}</span>

              {item.category}

              <span className="aptitude-category-count">
                {item.topics.length}
              </span>
            </button>
          ))}
        </aside>

        <section className="aptitude-topic-section">
          <div className="aptitude-topic-heading">
            <div>
              <span>SELECTED SUBJECT</span>

              <h2>
                {selectedCategory.icon} {selectedCategory.category}
              </h2>

              <p>
                {selectedCategory.topics.length} important concepts
                to strengthen your fundamentals.
              </p>
            </div>
          </div>

          <input
            className="aptitude-search"
            type="text"
            placeholder="Search technical topics..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="aptitude-topic-list">
            {filteredTopics.length > 0 ? (
              filteredTopics.map((topic, index) => (
                <div className="aptitude-topic-card" key={topic}>
                  <span className="aptitude-topic-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div>
                    <strong>{topic}</strong>
                    <p>Important placement preparation concept</p>
                  </div>

                  <span className="aptitude-topic-arrow">→</span>
                </div>
              ))
            ) : (
              <p>No matching topics found.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default TechnicalPreparation;

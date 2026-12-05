
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./AIChat.css";
import API_URL from "./api";

const STORAGE_KEY = "futuron_ai_chat_history";
const OLD_STORAGE_KEY = "futuron_ai_chat_messages";

const suggestions = [
  "How can I become a Data Analyst?",
  "Create a placement preparation roadmap for me.",
  "Which skills should I learn first?",
  "Suggest some beginner-friendly projects."
];

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getStudentScope() {
  try {
    const token = localStorage.getItem("futuron_access_token");

    if (token) {
      const payload = token.split(".")[1];
      const decoded = JSON.parse(
        atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
      );

      const identity =
        decoded.student_id ||
        decoded.sub ||
        decoded.email;

      if (identity) return String(identity);
    }
  } catch {
    // Fall back to the saved student information.
  }

  try {
    const student = JSON.parse(
      localStorage.getItem("futuron_student") || "{}"
    );

    const identity =
      student.student_id ||
      student.id ||
      student.email;

    if (identity) return String(identity);
  } catch {
    // Use the default scope if student data is unavailable.
  }

  return "default";
}

function getStorageKey() {
  return `${STORAGE_KEY}_${getStudentScope()}`;
}

function createConversation() {
  return {
    id: createId(),
    title: "New Chat",
    messages: [],
    updatedAt: Date.now()
  };
}

function loadChatData() {
  const storageKey = getStorageKey();

  try {
    const saved = localStorage.getItem(storageKey);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed.conversations)) {
        const conversations = parsed.conversations;
        const activeChatId =
          conversations.find(
            (chat) => chat.id === parsed.activeChatId
          )?.id || conversations[0]?.id || null;

        return { conversations, activeChatId };
      }
    }

    // Migrate messages saved by the previous AIChat version.
    const oldMessages = JSON.parse(
      localStorage.getItem(OLD_STORAGE_KEY) || "[]"
    );

    if (Array.isArray(oldMessages) && oldMessages.length > 0) {
      const migratedChat = {
        id: createId(),
        title: oldMessages.find((m) => m.role === "user")
          ?.content?.slice(0, 35) || "Previous Chat",
        messages: oldMessages,
        updatedAt: Date.now()
      };

      return {
        conversations: [migratedChat],
        activeChatId: migratedChat.id
      };
    }
  } catch (error) {
    console.error("Unable to load chat history:", error);
  }

  const firstChat = createConversation();

  return {
    conversations: [firstChat],
    activeChatId: firstChat.id
  };
}

// Fix escaped Markdown symbols occasionally returned by the AI.
function cleanMarkdown(text) {
  return text.replace(/\\([\*#>-])/g, "$1");
}

function createChatTitle(message) {
  const cleaned = message.replace(/\s+/g, " ").trim();

  if (cleaned.length <= 35) return cleaned;

  return `${cleaned.slice(0, 35).trim()}...`;
}

export default function AIChat() {
  const [chatData, setChatData] = useState(loadChatData);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const { conversations, activeChatId } = chatData;

  const activeChat =
    conversations.find((chat) => chat.id === activeChatId) ||
    conversations[0];

  const messages = activeChat?.messages || [];

  const selectedRole =
    localStorage.getItem("futuron_selected_role") || "Undecided";

  useEffect(() => {
    localStorage.setItem(getStorageKey(), JSON.stringify(chatData));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData, loading]);

  function updateActiveMessages(updatedMessages, firstUserMessage = null) {
    setChatData((previous) => ({
      ...previous,
      conversations: previous.conversations.map((chat) => {
        if (chat.id !== activeChatId) return chat;

        return {
          ...chat,
          messages: updatedMessages,
          title:
            chat.title === "New Chat" && firstUserMessage
              ? createChatTitle(firstUserMessage)
              : chat.title,
          updatedAt: Date.now()
        };
      })
    }));
  }

  async function sendMessage(text = input) {
    const content = text.trim();

    if (!content || loading || !activeChat) return;

    const token = localStorage.getItem("futuron_access_token");

    if (!token) {
      setError("Please log in again to use FUTURON AI Chat.");
      return;
    }

    const updatedMessages = [
      ...messages,
      { role: "user", content }
    ];

    updateActiveMessages(
      updatedMessages,
      messages.length === 0 ? content : null
    );

    setInput("");
    setError("");
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 180000);

    try {
      const response = await fetch(`${API_URL}/ai-career-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          target_role: selectedRole,
          matched_skills: [],
          missing_skills: [],
          career_goal:
            selectedRole !== "Undecided"
              ? `Prepare for ${selectedRole} placements`
              : "",
          messages: updatedMessages.slice(-20)
        }),
        signal: controller.signal
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || `Request failed (${response.status})`
        );
      }

      if (!data.reply) {
        throw new Error("FUTURON AI returned an empty response.");
      }

      updateActiveMessages([
        ...updatedMessages,
        { role: "assistant", content: data.reply }
      ]);
    } catch (err) {
      if (err.name === "AbortError") {
        setError("AI response took too long. Please try again.");
      } else {
        setError(err.message || "Unable to connect to FUTURON AI.");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function startNewChat() {
    if (loading) return;

    const newChat = createConversation();

    setChatData((previous) => ({
      conversations: [newChat, ...previous.conversations],
      activeChatId: newChat.id
    }));

    setInput("");
    setError("");
  }

  function openChat(chatId) {
    if (loading) return;

    setChatData((previous) => ({
      ...previous,
      activeChatId: chatId
    }));

    setInput("");
    setError("");
  }

  function deleteChat(event, chatId) {
    event.stopPropagation();

    if (loading) return;

    setChatData((previous) => {
      const remaining = previous.conversations.filter(
        (chat) => chat.id !== chatId
      );

      if (remaining.length === 0) {
        const newChat = createConversation();

        return {
          conversations: [newChat],
          activeChatId: newChat.id
        };
      }

      return {
        conversations: remaining,
        activeChatId:
          previous.activeChatId === chatId
            ? remaining[0].id
            : previous.activeChatId
      };
    });

    setInput("");
    setError("");
  }

  return (
    <div className="ai-chat-page">

      <aside className={`chat-history-sidebar ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <div className="history-sidebar-header">
          <div className="history-brand">
            <span className="ai-chat-logo">✦</span>
            <span>FUTURON AI</span>
          </div>

          <button
            className="sidebar-close-button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <button
          className="sidebar-new-chat"
          onClick={startNewChat}
          disabled={loading}
        >
          <span>＋</span> New Chat
        </button>

        <div className="chat-history-heading">RECENT CHATS</div>

        <div className="chat-history-list">
          {conversations.map((chat) => (
            <div
              key={chat.id}
              className={`chat-history-item ${
                chat.id === activeChatId ? "active-history-chat" : ""
              }`}
              onClick={() => openChat(chat.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") openChat(chat.id);
              }}
            >
              <span className="history-chat-icon">◷</span>

              <span className="history-chat-title">
                {chat.title}
              </span>

              <button
                className="delete-history-chat"
                onClick={(event) => deleteChat(event, chat.id)}
                disabled={loading}
                title="Delete chat"
                aria-label="Delete chat"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="history-sidebar-footer">
          Your career conversations
        </div>
      </aside>

      <div className="ai-chat-content">

        <header className="ai-chat-header">
          <div className="ai-chat-heading">
            <button
              className="sidebar-toggle-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle chat history"
            >
              ☰
            </button>

            <div className="ai-chat-header-icon">✦</div>

            <div>
              <h1>FUTURON AI Career Chat</h1>
              <p>Your personal career and placement mentor</p>
            </div>
          </div>

          <button
            className="new-chat-button"
            onClick={startNewChat}
            disabled={loading}
          >
            + New Chat
          </button>
        </header>

        <main className="ai-chat-main">
          {messages.length === 0 ? (
            <section className="ai-chat-welcome">
              <div className="welcome-icon">✦</div>
              <h2>How can I help you today?</h2>
              <p>
                Ask me about careers, skills, projects, learning paths
                and placement preparation.
              </p>

              <div className="chat-suggestions">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                  >
                    {suggestion}
                    <span>↗</span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="chat-messages">
              {messages.map((message, index) => (
                <div
                  className={`chat-message ${
                    message.role === "user"
                      ? "user-message"
                      : "ai-message"
                  }`}
                  key={`${index}-${message.role}`}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? "You" : "✦"}
                  </div>

                  <div className="message-content">
                    <div className="message-author">
                      {message.role === "user" ? "You" : "FUTURON AI"}
                    </div>

                    <div className="message-text">
                      {message.role === "assistant" ? (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {cleanMarkdown(message.content)}
                        </ReactMarkdown>
                      ) : (
                        message.content
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="chat-message ai-message">
                  <div className="message-avatar">✦</div>

                  <div className="message-content">
                    <div className="message-author">FUTURON AI</div>

                    <div className="typing-indicator">
                      <span />
                      <span />
                      <span />
                      <small>Thinking...</small>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </section>
          )}

          {error && <div className="chat-error">{error}</div>}
        </main>

        <footer className="ai-chat-footer">
          <div className="chat-input-wrapper">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message FUTURON AI..."
              rows={1}
              disabled={loading}
            />

            <button
              className="send-message-button"
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              ↑
            </button>
          </div>

          <p>Enter to send · Shift + Enter for a new line</p>
        </footer>

      </div>
    </div>
  );
}

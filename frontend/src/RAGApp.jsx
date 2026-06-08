/**
 * RAG Model Web App — Full Frontend UI
 * Dark mode, neon cyan accents, futuristic SaaS aesthetic
 * Single-file React component for Vite + React + Tailwind CSS
 *
 * Components:
 *  - LoginPage
 *  - DashboardLayout
 *  - Sidebar
 *  - ChatWindow
 *  - ChatMessage
 *  - ChatInput
 *  - DocumentUpload (inline in ChatInput)
 *
 * Font used: 'Space Mono' (monospace, techy) + 'Syne' (display, futuristic)
 * Add to index.html:
 * <link href="https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@400;600;700;800&display=swap" rel="stylesheet">
 */

import { useState, useRef, useEffect } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.message || `Request failed: ${res.status}`);
  }
  return data;
}

// ─────────────────────────────────────────────
// DUMMY DATA
// ─────────────────────────────────────────────

const DUMMY_PAST_CHATS = [
  { id: 1, title: "Summarise Q3 financials", time: "2h ago" },
  { id: 2, title: "Legal contract analysis", time: "Yesterday" },
  { id: 3, title: "HR policy extraction", time: "2 days ago" },
  { id: 4, title: "Product roadmap Q&A", time: "3 days ago" },
  { id: 5, title: "Research paper deep-dive", time: "Last week" },
];

const DUMMY_DOCUMENTS = [];

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: "ai",
    text: "Hello! I'm your RAG assistant. Upload a PDF first, then ask questions about your indexed knowledge base.",
    time: "Now",
  },
];

// ─────────────────────────────────────────────
// ICONS (inline SVG, no external dependency)
// ─────────────────────────────────────────────

const Icon = {
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Chat: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  File: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  ),
  Upload: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
    </svg>
  ),
  Send: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
  ),
  User: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Logout: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Brain: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.44-4.66z"/>
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.44-4.66z"/>
    </svg>
  ),
  Folder: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  Clock: () => (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  X: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Lock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
  Mail: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
};

// ─────────────────────────────────────────────
// GLOBAL STYLES (injected once)
// ─────────────────────────────────────────────

const GlobalStyle = () => {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Syne:wght@400;600;700;800&display=swap');

      *, *::before, *::after { box-sizing: border-box; }

      body {
        margin: 0;
        background: #080b14;
        font-family: 'Syne', sans-serif;
        color: #e2e8f0;
        -webkit-font-smoothing: antialiased;
      }

      ::-webkit-scrollbar { width: 4px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: #2a2060; border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: #00f5d4; }

      .mono { font-family: 'Space Mono', monospace; }

      /* Neon glow utilities */
      .glow-cyan { box-shadow: 0 0 12px 2px rgba(0,245,212,0.25); }
      .glow-violet { box-shadow: 0 0 14px 3px rgba(139,92,246,0.3); }
      .text-glow-cyan { text-shadow: 0 0 10px rgba(0,245,212,0.6); }

      /* Input focus ring */
      .rag-input:focus {
        outline: none;
        border-color: #00f5d4;
        box-shadow: 0 0 0 2px rgba(0,245,212,0.15), 0 0 12px rgba(0,245,212,0.1);
      }

      /* Button press */
      .btn-press:active { transform: scale(0.96); }

      /* Chat bubble animation */
      @keyframes bubbleIn {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .bubble-in { animation: bubbleIn 0.22s ease-out forwards; }

      /* Sidebar item hover */
      .sidebar-item {
        transition: background 0.15s, padding-left 0.15s, color 0.15s;
      }
      .sidebar-item:hover {
        background: rgba(0,245,212,0.06);
        padding-left: 14px;
        color: #00f5d4;
      }
      .sidebar-item.active {
        background: rgba(0,245,212,0.1);
        border-left: 2px solid #00f5d4;
        color: #00f5d4;
      }

      /* Login card shimmer border */
      @keyframes borderGlow {
        0%,100% { box-shadow: 0 0 18px 2px rgba(0,245,212,0.18); }
        50%      { box-shadow: 0 0 28px 6px rgba(0,245,212,0.32); }
      }
      .login-card { animation: borderGlow 3.5s ease-in-out infinite; }

      /* Scan line effect on login background */
      .scanlines::after {
        content: '';
        position: fixed;
        inset: 0;
        background: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 3px,
          rgba(0,245,212,0.012) 3px,
          rgba(0,245,212,0.012) 4px
        );
        pointer-events: none;
        z-index: 0;
      }

      /* Spinner */
      @keyframes spin { to { transform: rotate(360deg); } }
      .spinner {
        width: 18px; height: 18px;
        border: 2px solid rgba(0,245,212,0.2);
        border-top-color: #00f5d4;
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
      }

      /* Upload pill animation */
      @keyframes fadeSlideUp {
        from { opacity:0; transform: translateY(6px); }
        to   { opacity:1; transform: translateY(0); }
      }
      .fade-up { animation: fadeSlideUp 0.2s ease-out forwards; }

      /* Sidebar pulse dot */
      @keyframes pulse {
        0%,100% { opacity:1; } 50% { opacity:0.3; }
      }
      .pulse-dot { animation: pulse 2s ease-in-out infinite; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  return null;
};

// ─────────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────────

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      onLogin(data.user || { email });
    } catch (err) {
      setError(err.message || "Backend login failed. Check if FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="scanlines"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(ellipse at 60% 40%, #0d1733 0%, #080b14 65%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background grid decoration */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        backgroundImage:
          "linear-gradient(rgba(0,245,212,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,245,212,0.04) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />

      {/* Ambient glow blobs */}
      <div style={{
        position: "absolute", width: 500, height: 500, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(0,245,212,0.06) 0%, transparent 70%)",
        top: "-100px", left: "-80px", zIndex: 0,
      }} />
      <div style={{
        position: "absolute", width: 400, height: 400, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)",
        bottom: "-60px", right: "-60px", zIndex: 0,
      }} />

      {/* Login card */}
      <div
        className="login-card"
        style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 420,
          background: "rgba(13,17,35,0.92)",
          border: "1px solid rgba(0,245,212,0.22)",
          borderRadius: 20,
          padding: "44px 40px 40px",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Logo area */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 54, height: 54, borderRadius: 14,
            background: "rgba(0,245,212,0.08)",
            border: "1px solid rgba(0,245,212,0.3)",
            color: "#00f5d4", marginBottom: 16,
          }}>
            <Icon.Brain />
          </div>
          <h1 className="text-glow-cyan" style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 26, fontWeight: 800,
            color: "#00f5d4", margin: "0 0 6px",
            letterSpacing: "-0.5px",
          }}>
            RAG<span style={{ color: "#8b5cf6" }}>mind</span>
          </h1>
          <p style={{ color: "#64748b", fontSize: 13, margin: 0, fontFamily: "'Space Mono', monospace" }}>
            Retrieval-Augmented Intelligence
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Email */}
          <div>
            <label style={{
              display: "block", fontSize: 11, fontWeight: 600,
              color: "#94a3b8", marginBottom: 8, letterSpacing: "0.08em",
              textTransform: "uppercase", fontFamily: "'Space Mono', monospace",
            }}>Email</label>
            <div style={{ position: "relative" }}>
              <span style={{
                position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
                color: "#475569",
              }}>
                <Icon.Mail />
              </span>
              <input
                className="rag-input"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                style={{
                  width: "100%", paddingLeft: 42, paddingRight: 16,
                  paddingTop: 12, paddingBottom: 12,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10, color: "#e2e8f0",
                  fontSize: 14, transition: "all 0.2s",
                  fontFamily: "'Syne', sans-serif",
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{
              display: "block", fontSize: 11, fontWeight: 600,
              color: "#94a3b8", marginBottom: 8, letterSpacing: "0.08em",
              textTransform: "uppercase", fontFamily: "'Space Mono', monospace",
            }}>Password</label>
            <div style={{ position: "relative" }}>
              <span style={{
                position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
                color: "#475569",
              }}>
                <Icon.Lock />
              </span>
              <input
                className="rag-input"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••"
                autoComplete="current-password"
                style={{
                  width: "100%", paddingLeft: 42, paddingRight: 16,
                  paddingTop: 12, paddingBottom: 12,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10, color: "#e2e8f0",
                  fontSize: 14, transition: "all 0.2s",
                  fontFamily: "'Syne', sans-serif",
                  letterSpacing: "0.15em",
                }}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p style={{
              color: "#f87171", fontSize: 12, margin: "0",
              fontFamily: "'Space Mono', monospace",
            }}>{error}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn-press"
            disabled={loading}
            style={{
              marginTop: 8,
              padding: "13px",
              borderRadius: 10,
              border: "none",
              background: loading
                ? "rgba(0,245,212,0.3)"
                : "linear-gradient(135deg, #00f5d4 0%, #00c4a7 100%)",
              color: "#080b14",
              fontWeight: 700,
              fontSize: 14,
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              fontFamily: "'Syne', sans-serif",
              letterSpacing: "0.04em",
              transition: "opacity 0.2s, transform 0.1s",
            }}
          >
            {loading ? (
              <><div className="spinner" /> Authenticating…</>
            ) : (
              "Sign In →"
            )}
          </button>
        </form>

        {/* Footer hint */}
        <p style={{
          textAlign: "center", marginTop: 28, fontSize: 11,
          color: "#334155", fontFamily: "'Space Mono', monospace",
        }}>
          Backend login endpoint: /api/login
        </p>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────

const Sidebar = ({ user, onNewChat, onLogout, activeChatId, onSelectChat, documents }) => {
  return (
    <aside style={{
      width: "30%",
      minWidth: 240,
      maxWidth: 320,
      height: "100vh",
      background: "linear-gradient(180deg, #0c0f1e 0%, #0a0d1a 100%)",
      borderRight: "1px solid rgba(139,92,246,0.15)",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    }}>

      {/* Top logo area */}
      <div style={{
        padding: "22px 20px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(0,245,212,0.1)",
            border: "1px solid rgba(0,245,212,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#00f5d4",
          }}>
            <Icon.Brain />
          </div>
          <div>
            <h2 className="text-glow-cyan" style={{
              margin: 0, fontSize: 17, fontWeight: 800,
              color: "#00f5d4", letterSpacing: "-0.3px",
            }}>
              RAG<span style={{ color: "#8b5cf6" }}>mind</span>
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
              <span className="pulse-dot" style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#00f5d4", display: "inline-block",
              }} />
              <span style={{ fontSize: 10, color: "#475569", fontFamily: "'Space Mono', monospace" }}>
                System Online
              </span>
            </div>
          </div>
        </div>

        {/* New Chat button */}
        <button
          onClick={onNewChat}
          className="btn-press"
          style={{
            width: "100%", padding: "10px 14px",
            borderRadius: 10,
            background: "rgba(0,245,212,0.08)",
            border: "1px solid rgba(0,245,212,0.25)",
            color: "#00f5d4", fontSize: 13, fontWeight: 600,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
            fontFamily: "'Syne', sans-serif",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(0,245,212,0.14)";
            e.currentTarget.style.boxShadow = "0 0 12px rgba(0,245,212,0.2)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "rgba(0,245,212,0.08)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <Icon.Plus /> New Chat
        </button>
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 0" }}>

        {/* Past Chats section */}
        <div style={{ marginBottom: 8 }}>
          <div style={{
            padding: "8px 20px 6px",
            fontSize: 10, fontWeight: 700,
            color: "#334155", letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontFamily: "'Space Mono', monospace",
          }}>
            Recent Chats
          </div>
          {DUMMY_PAST_CHATS.map(chat => (
            <div
              key={chat.id}
              className={`sidebar-item ${activeChatId === chat.id ? "active" : ""}`}
              onClick={() => onSelectChat(chat.id)}
              style={{
                padding: "9px 20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 13,
                color: activeChatId === chat.id ? "#00f5d4" : "#94a3b8",
                borderLeft: activeChatId === chat.id ? "2px solid #00f5d4" : "2px solid transparent",
              }}
            >
              <span style={{ color: activeChatId === chat.id ? "#00f5d4" : "#475569", flexShrink: 0 }}>
                <Icon.Chat />
              </span>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  fontWeight: activeChatId === chat.id ? 600 : 400,
                }}>
                  {chat.title}
                </div>
                <div style={{
                  fontSize: 10, color: "#334155", marginTop: 1,
                  display: "flex", alignItems: "center", gap: 3,
                  fontFamily: "'Space Mono', monospace",
                }}>
                  <Icon.Clock /> {chat.time}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "8px 0" }} />

        {/* Uploaded Documents section */}
        <div>
          <div style={{
            padding: "8px 20px 6px",
            fontSize: 10, fontWeight: 700,
            color: "#334155", letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontFamily: "'Space Mono', monospace",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Icon.Folder /> Indexed Documents
          </div>
          {documents.map(doc => (
            <div
              key={doc.id}
              className="sidebar-item"
              style={{
                padding: "8px 20px",
                cursor: "pointer",
                display: "flex",
                alignItems: "flex-start",
                gap: 9,
                fontSize: 12,
                color: "#64748b",
                borderLeft: "2px solid transparent",
              }}
            >
              <span style={{ color: "#7c3aed", marginTop: 1, flexShrink: 0 }}>
                <Icon.File />
              </span>
              <div style={{ overflow: "hidden" }}>
                <div style={{
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  fontSize: 12,
                }}>
                  {doc.name}
                </div>
                <div style={{
                  fontSize: 10, color: "#334155", marginTop: 1,
                  fontFamily: "'Space Mono', monospace",
                }}>
                  {doc.size} · {doc.pages}p
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* User profile + Logout */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.06)",
        padding: "14px 16px",
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 12px", borderRadius: 10,
          background: "rgba(255,255,255,0.03)",
          marginBottom: 8,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg, #7c3aed, #00f5d4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", flexShrink: 0,
          }}>
            <Icon.User />
          </div>
          <div style={{ flex: 1, overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user.email.split("@")[0]}
            </div>
            <div style={{ fontSize: 10, color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "'Space Mono', monospace" }}>
              {user.email}
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="btn-press"
          style={{
            width: "100%", padding: "9px 12px",
            borderRadius: 8,
            background: "transparent",
            border: "1px solid rgba(248,113,113,0.2)",
            color: "#f87171", fontSize: 12, fontWeight: 600,
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
            fontFamily: "'Syne', sans-serif",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(248,113,113,0.08)";
            e.currentTarget.style.borderColor = "rgba(248,113,113,0.4)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(248,113,113,0.2)";
          }}
        >
          <Icon.Logout /> Sign Out
        </button>
      </div>
    </aside>
  );
};

// ─────────────────────────────────────────────
// CHAT MESSAGE
// ─────────────────────────────────────────────

const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div
      className="bubble-in"
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: 16,
        gap: 10,
        alignItems: "flex-end",
      }}
    >
      {/* AI avatar */}
      {!isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          background: "linear-gradient(135deg, #4c1d95, #7c3aed)",
          border: "1px solid rgba(139,92,246,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
          color: "#c4b5fd",
        }}>
          <Icon.Brain />
        </div>
      )}

      <div style={{ maxWidth: "72%", display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start" }}>
        <div style={{
          padding: "11px 16px",
          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
          background: isUser
            ? "linear-gradient(135deg, #3b1f6e 0%, #4c2080 100%)"
            : "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
          boxShadow: isUser
            ? "0 2px 12px rgba(76,32,128,0.4)"
            : "0 2px 14px rgba(124,58,237,0.35)",
          border: isUser
            ? "1px solid rgba(167,139,250,0.2)"
            : "1px solid rgba(139,92,246,0.35)",
          fontSize: 14,
          lineHeight: "1.65",
          color: "#e9d5ff",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}>
          {/* Render bold markdown (**text**) simply */}
          {message.text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={i} style={{ color: "#c4b5fd" }}>{part.slice(2, -2)}</strong>
              : <span key={i}>{part}</span>
          )}
        </div>
        <span style={{
          fontSize: 10, color: "#334155", marginTop: 5,
          fontFamily: "'Space Mono', monospace",
        }}>
          {message.time}
        </span>
      </div>

      {/* User avatar */}
      {isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          background: "linear-gradient(135deg, #00c4a7, #00f5d4)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
          color: "#080b14",
        }}>
          <Icon.User />
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
// CHAT INPUT
// ─────────────────────────────────────────────

const ChatInput = ({ onSend, disabled }) => {
  const [text, setText] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileRef = useRef(null);
  const textRef = useRef(null);

  const handleSend = () => {
    if (disabled || (!text.trim() && !uploadedFile)) return;
    onSend({
      text: text.trim() || (uploadedFile ? `[Uploaded: ${uploadedFile.name}]` : ""),
      file: uploadedFile,
    });
    setText("");
    setUploadedFile(null);
    textRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setUploadedFile(file);
    e.target.value = "";
  };

  return (
    <div style={{
      padding: "14px 20px 18px",
      borderTop: "1px solid rgba(139,92,246,0.12)",
      background: "rgba(8,11,20,0.97)",
      backdropFilter: "blur(8px)",
    }}>
      {/* Uploaded file pill */}
      {uploadedFile && (
        <div className="fade-up" style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: "rgba(0,245,212,0.08)",
          border: "1px solid rgba(0,245,212,0.25)",
          borderRadius: 20, padding: "5px 12px",
          marginBottom: 10, fontSize: 12, color: "#00f5d4",
        }}>
          <Icon.File />
          <span style={{ fontFamily: "'Space Mono', monospace", maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {uploadedFile.name}
          </span>
          <button
            onClick={() => setUploadedFile(null)}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#475569", padding: 2, display: "flex",
              transition: "color 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "#f87171"}
            onMouseLeave={e => e.currentTarget.style.color = "#475569"}
          >
            <Icon.X />
          </button>
        </div>
      )}

      {/* Input row */}
      <div style={{
        display: "flex", alignItems: "flex-end", gap: 10,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(139,92,246,0.2)",
        borderRadius: 14,
        padding: "10px 12px",
        transition: "border-color 0.2s, box-shadow 0.2s",
      }}
        onFocusCapture={e => {
          e.currentTarget.style.borderColor = "rgba(0,245,212,0.4)";
          e.currentTarget.style.boxShadow = "0 0 0 2px rgba(0,245,212,0.08)";
        }}
        onBlurCapture={e => {
          e.currentTarget.style.borderColor = "rgba(139,92,246,0.2)";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Upload button */}
        <button
          onClick={() => fileRef.current?.click()}
          className="btn-press"
          title="Upload PDF"
          style={{
            background: "none", border: "none",
            color: "#00f5d4", cursor: "pointer",
            padding: "4px 6px",
            display: "flex", alignItems: "center",
            borderRadius: 8,
            transition: "background 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(0,245,212,0.1)"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <Icon.Upload />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        {/* Text area */}
        <textarea
          ref={textRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a question about your documents…"
          rows={1}
          style={{
            flex: 1, background: "none", border: "none",
            color: "#e2e8f0", fontSize: 14, resize: "none",
            fontFamily: "'Syne', sans-serif",
            lineHeight: "1.5", outline: "none",
            maxHeight: 120, overflowY: "auto",
          }}
          onInput={e => {
            e.target.style.height = "auto";
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
          }}
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={disabled || (!text.trim() && !uploadedFile)}
          className="btn-press"
          style={{
            padding: "8px 10px",
            borderRadius: 10,
            border: "none",
            background: (!disabled && (text.trim() || uploadedFile))
              ? "linear-gradient(135deg, #00f5d4, #00c4a7)"
              : "rgba(255,255,255,0.06)",
            color: (!disabled && (text.trim() || uploadedFile)) ? "#080b14" : "#334155",
            cursor: (!disabled && (text.trim() || uploadedFile)) ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}
        >
          <Icon.Send />
        </button>
      </div>

      <p style={{
        textAlign: "center", margin: "8px 0 0",
        fontSize: 10, color: "#1e293b",
        fontFamily: "'Space Mono', monospace",
      }}>
        Shift+Enter for new line · PDF upload indexes to knowledge base
      </p>
    </div>
  );
};

// ─────────────────────────────────────────────
// CHAT WINDOW
// ─────────────────────────────────────────────

const ChatWindow = ({ messages, onSend, chatTitle, isBusy }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      overflow: "hidden",
      background: "#080b14",
    }}>
      {/* Chat header */}
      <div style={{
        padding: "16px 24px",
        borderBottom: "1px solid rgba(139,92,246,0.12)",
        background: "rgba(10,13,22,0.95)",
        backdropFilter: "blur(8px)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#00f5d4",
          boxShadow: "0 0 8px #00f5d4",
        }} />
        <h2 style={{
          margin: 0, fontSize: 15, fontWeight: 700,
          color: "#e2e8f0", letterSpacing: "-0.2px",
        }}>
          {chatTitle}
        </h2>
        <span style={{
          marginLeft: "auto", fontSize: 11,
          color: "#334155", fontFamily: "'Space Mono', monospace",
        }}>
          RAGmind · {messages.length} messages
        </span>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1, overflowY: "auto",
        padding: "24px 28px",
      }}>
        {messages.length === 0 && (
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            height: "100%", gap: 14,
          }}>
            <div style={{
              width: 60, height: 60, borderRadius: 18,
              background: "rgba(124,58,237,0.1)",
              border: "1px solid rgba(139,92,246,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#7c3aed",
            }}>
              <Icon.Brain />
            </div>
            <p style={{
              color: "#334155", fontSize: 14, textAlign: "center",
              fontFamily: "'Space Mono', monospace",
              maxWidth: 320, lineHeight: 1.6,
            }}>
              New conversation started.<br />Ask anything or upload a document.
            </p>
          </div>
        )}
        {messages.map(msg => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Chat input fixed at bottom */}
      <ChatInput onSend={onSend} disabled={isBusy} />
    </div>
  );
};

// ─────────────────────────────────────────────
// DASHBOARD LAYOUT
// ─────────────────────────────────────────────

const DashboardLayout = ({ user, onLogout }) => {
  const [activeChatId, setActiveChatId] = useState(1);
  const [chatTitle, setChatTitle] = useState("Summarise Q3 financials");
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [documents, setDocuments] = useState(DUMMY_DOCUMENTS);
  const [msgCounter, setMsgCounter] = useState(100);
  const [isBusy, setIsBusy] = useState(false);

  const getNow = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const handleSend = async ({ text, file }) => {
    const base = msgCounter;
    const userMessage = {
      id: base,
      role: "user",
      text: file ? `📎 Uploaded document: ${file.name}${text ? `\n\n${text}` : ""}` : text,
      time: getNow(),
    };
    const pendingMessage = {
      id: base + 1,
      role: "ai",
      text: file ? "Uploading and indexing your PDF…" : "Thinking with your indexed documents…",
      time: getNow(),
    };

    setMessages(prev => [...prev, userMessage, pendingMessage]);
    setMsgCounter(c => c + 2);
    setIsBusy(true);

    try {
      let finalText = "";

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadData = await apiRequest("/api/upload", { method: "POST", body: formData });

        setDocuments(prev => [
          {
            id: Date.now(),
            name: uploadData.filename || file.name,
            size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
            pages: "?",
          },
          ...prev,
        ]);

        finalText = `Indexed **${uploadData.filename || file.name}** successfully. Added ${uploadData.chunks_added} chunks to ChromaDB. You can now ask questions about this document.`;

        if (text && !text.startsWith("[Uploaded:")) {
          const askData = await apiRequest("/api/ask", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: text }),
          });
          finalText += `\n\n**Answer:**\n${askData.answer}`;
        }
      } else {
        const askData = await apiRequest("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text }),
        });
        finalText = askData.answer;
      }

      setMessages(prev => prev.map(msg => msg.id === base + 1 ? { ...msg, text: finalText, time: getNow() } : msg));
    } catch (err) {
      setMessages(prev => prev.map(msg => msg.id === base + 1 ? {
        ...msg,
        text: `Backend error: ${err.message}. Make sure the FastAPI server is running on ${API_BASE}.`,
        time: getNow(),
      } : msg));
    } finally {
      setIsBusy(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
    setChatTitle("New Conversation");
  };

  const handleSelectChat = (id) => {
    const chat = DUMMY_PAST_CHATS.find(c => c.id === id);
    setActiveChatId(id);
    setChatTitle(chat?.title ?? "Chat");
    setMessages(id === 1 ? INITIAL_MESSAGES : []);
  };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar
        user={user}
        onNewChat={handleNewChat}
        onLogout={onLogout}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        documents={documents}
      />
      <ChatWindow
        messages={messages}
        onSend={handleSend}
        chatTitle={chatTitle}
        isBusy={isBusy}
      />
    </div>
  );
};

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <>
      <GlobalStyle />
      {user ? (
        <DashboardLayout user={user} onLogout={() => setUser(null)} />
      ) : (
        <LoginPage onLogin={(u) => setUser(u)} />
      )}
    </>
  );
}

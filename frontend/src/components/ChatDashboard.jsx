import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  Sparkles,
  Send,
  Trash2,
  Edit3,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Download,
  Plus,
  Search,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Sun,
  User,
  Check,
  X,
  FileDown
} from "lucide-react";
import { Button } from "./ui/Button";
import { Skeleton } from "./ui/Skeleton";
import { Dialog } from "./ui/Dialog";
import { Input } from "./ui/Input";

const API_BASE = (() => {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return import.meta.env.DEV ? "http://localhost:8000/api" : "/api";
})();

export default function ChatDashboard() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingToken, setStreamingToken] = useState("");
  const [currentAssistantMsgId, setCurrentAssistantMsgId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Dialog Modals
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [sessionToRename, setSessionToRename] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  // Voice Settings
  const [voiceInputActive, setVoiceInputActive] = useState(false);
  const [voiceOutputActive, setVoiceOutputActive] = useState(false);
  const recognitionRef = useRef(null);

  const messageEndRef = useRef(null);

  // 1. Initial Load: Fetch History
  useEffect(() => {
    fetchSessions();
    setupSpeechRecognition();
  }, []);

  // Scroll to bottom
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingToken]);

  // Fetch Session messages when activeSessionId changes
  useEffect(() => {
    if (activeSessionId) {
      fetchSessionMessages(activeSessionId);
    } else {
      setMessages([]);
    }
  }, [activeSessionId]);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(`${API_BASE}/history`);
      setSessions(res.data);
      if (res.data.length > 0 && !activeSessionId) {
        setActiveSessionId(res.data[0].id);
      }
    } catch (err) {
      console.error("Failed to load chat history:", err);
    }
  };

  const fetchSessionMessages = async (sid) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/history/${sid}`);
      setMessages(res.data.messages);
    } catch (err) {
      console.error("Failed to fetch session messages:", err);
    } finally {
      setLoading(false);
    }
  };

  // Create Chat Session
  const createNewChat = async () => {
    try {
      const res = await axios.post(`${API_BASE}/new-chat`);
      setSessions((prev) => [res.data, ...prev]);
      setActiveSessionId(res.data.id);
      setMessages([]);
      setInputMessage("");
    } catch (err) {
      console.error("Failed to create new chat:", err);
    }
  };

  // Delete Chat Session
  const triggerDelete = (e, session) => {
    e.stopPropagation();
    setSessionToDelete(session);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!sessionToDelete) return;
    try {
      await axios.delete(`${API_BASE}/history/${sessionToDelete.id}`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionToDelete.id));
      if (activeSessionId === sessionToDelete.id) {
        setActiveSessionId(null);
      }
      setDeleteModalOpen(false);
      setSessionToDelete(null);
    } catch (err) {
      console.error("Failed to delete session:", err);
    }
  };

  // Rename Chat Session
  const triggerRename = (e, session) => {
    e.stopPropagation();
    setSessionToRename(session);
    setNewTitle(session.title);
    setRenameModalOpen(true);
  };

  const confirmRename = async () => {
    if (!sessionToRename || !newTitle.trim()) return;
    try {
      await axios.put(`${API_BASE}/history/${sessionToRename.id}`, {
        title: newTitle.trim()
      });
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionToRename.id ? { ...s, title: newTitle.trim() } : s))
      );
      setRenameModalOpen(false);
      setSessionToRename(null);
    } catch (err) {
      console.error("Failed to rename session:", err);
    }
  };

  const clearAllHistory = async () => {
    if (!window.confirm("Are you sure you want to clear your entire chat history?")) return;
    try {
      for (const s of sessions) {
        await axios.delete(`${API_BASE}/history/${s.id}`);
      }
      setSessions([]);
      setActiveSessionId(null);
      setMessages([]);
    } catch (err) {
      console.error("Failed to clear chat history:", err);
    }
  };

  // 2. Submit Chat Message
  const handleSendMessage = async (customMessage = "") => {
    const textToSend = customMessage || inputMessage;
    if (!textToSend.trim()) return;

    let currentSessionId = activeSessionId;
    
    // Create new session if none is active
    if (!currentSessionId) {
      try {
        const res = await axios.post(`${API_BASE}/new-chat`, { title: textToSend.substring(0, 30) });
        currentSessionId = res.data.id;
        setActiveSessionId(currentSessionId);
        setSessions((prev) => [res.data, ...prev]);
      } catch (err) {
        console.error("Failed to establish session:", err);
        return;
      }
    }

    // Clear input immediately for UX responsiveness
    if (!customMessage) setInputMessage("");

    // Add user message locally
    const tempUserMsg = { role: "user", content: textToSend, timestamp: new Date() };
    setMessages((prev) => [...prev, tempUserMsg]);

    setLoading(true);
    setStreamingToken("");
    setCurrentAssistantMsgId(null);

    try {
      // Connect to SSE streaming endpoint
      const response = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: currentSessionId, message: textToSend })
      });

      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantResponseBuffer = "";
      let lineBuffer = "";
      let assistantMsgId = null; // Local variable to bypass React state update lag for the rating ID

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        lineBuffer += decoder.decode(value, { stream: true });

        const lines = lineBuffer.split("\n");
        lineBuffer = lines.pop(); // Keep partial line in buffer

        for (const rawLine of lines) {
          const line = rawLine.trim();

          if (line.startsWith("data:")) {
            const dataStr = line.slice(5).trim();

            if (dataStr === "[DONE]") continue;

            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.token) {
                assistantResponseBuffer += parsed.token;
                setStreamingToken(assistantResponseBuffer);
              } else if (parsed.message_id) {
                assistantMsgId = parsed.message_id;
                setCurrentAssistantMsgId(parsed.message_id);
              } else if (parsed.error) {
                console.error("SSE stream error:", parsed.error);
              }
            } catch (_) {
              // Ignore incomplete/malformed lines
            }
          }
        }
      }

      // Streaming complete, append assistant message in DB state representation
      const tempAssistantMsg = {
        id: assistantMsgId || Date.now(), // Uses local variable immediately
        role: "assistant",
        content: assistantResponseBuffer,
        timestamp: new Date(),
        rating: "none"
      };

      setMessages((prev) => [...prev, tempAssistantMsg]);
      setStreamingToken("");
      fetchSessions(); // Refresh titles if they changed

      // Speech TTS output if active
      if (voiceOutputActive) {
        speakResponse(assistantResponseBuffer);
      }

    } catch (err) {
      console.error("Streaming chat connection failed:", err);
      alert("Error: Chat limits or security checks triggered.");
    } finally {
      setLoading(false);
    }
  };

  // Rate Assistant Message
  const rateMessage = async (messageId, ratingVal) => {
    try {
      const res = await axios.post(`${API_BASE}/chat/${messageId}/rate`, {
        rating: ratingVal
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, rating: res.data.rating } : m))
      );
    } catch (err) {
      console.error("Failed to rate message:", err);
    }
  };

  // Speech Recognition (Voice Input)
  const setupSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => setVoiceInputActive(true);
      rec.onend = () => setVoiceInputActive(false);
      rec.onresult = (e) => {
        const text = e.results[0][0].transcript;
        setInputMessage(text);
      };

      recognitionRef.current = rec;
    }
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    if (voiceInputActive) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Speech Synthesis (Text to Speech)
  const speakResponse = (text) => {
    // Strip markdown formatting before speaking
    const cleanText = text.replace(/[*#`_\-]/g, "").trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "en-US";
    window.speechSynthesis.cancel(); // Stop current speech
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceOutput = () => {
    const nextVal = !voiceOutputActive;
    setVoiceOutputActive(nextVal);
    if (!nextVal) {
      window.speechSynthesis.cancel();
    }
  };

  // Regenerate Response
  const handleRegenerate = () => {
    // Find the last user query in the messages list
    const userQueries = messages.filter((m) => m.role === "user");
    if (userQueries.length === 0) return;

    const lastQuery = userQueries[userQueries.length - 1].content;
    
    // Remove the last assistant reply locally for neatness
    if (messages[messages.length - 1].role === "assistant") {
      setMessages((prev) => prev.slice(0, -1));
    }
    
    handleSendMessage(lastQuery);
  };

  // Markdown Code-Formatter (Safe layout structure)
  const renderMessageContent = (text) => {
    if (!text) return "";
    let html = text;

    // Code Blocks: ```code```
    html = html.replace(/```([\s\S]*?)```/g, (match, code) => {
      const escapedCode = code.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return `
        <div class="relative group my-3">
          <pre class="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto border border-slate-800 text-xs font-mono font-normal"><code>${escapedCode}</code></pre>
          <button onclick="navigator.clipboard.writeText(\`${code.replace(/`/g, "\\`").replace(/\$/g, "\\$")}\`); alert('Code copied!')" class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-slate-800/90 text-slate-350 hover:text-white px-2 py-1 text-xs rounded border border-slate-700 transition-all shadow">
            Copy
          </button>
        </div>
      `;
    });

    // Inline Code: `code`
    html = html.replace(/`([^`\n]+)`/g, '<code class="bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">$1</code>');

    // Bold: **text**
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-slate-900 dark:text-white">$1</strong>');

    // Italic: *text*
    html = html.replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');

    // Bullet list formatter
    html = html.replace(/^\s*[-*]\s+(.+)$/gm, '<li class="ml-4 list-disc">$1</li>');

    // Link: [text](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-brand-500 hover:underline">$1</a>');

    // Paragraph spacing
    html = html.replace(/\n\n/g, '<div class="h-2"></div>');
    html = html.replace(/\n/g, "<br/>");

    return <div className="prose max-w-none break-words text-sm md:text-base leading-relaxed text-slate-800 dark:text-slate-100" dangerouslySetInnerHTML={{ __html: html }} />;
  };

  // Data Exporters
  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(messages, null, 2));
    const dlAnchorElem = document.createElement("a");
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `chat-session-${activeSessionId || "log"}.json`);
    dlAnchorElem.click();
  };

  const downloadTXT = () => {
    let text = `SupportGenie AI Chat Export - Session: ${activeSessionId || ""}\n`;
    text += `Generated at: ${new Date().toLocaleString()}\n`;
    text += "========================================================\n\n";

    messages.forEach((m) => {
      text += `[${m.role.toUpperCase()}] (${new Date(m.timestamp).toLocaleTimeString()}):\n`;
      text += `${m.content}\n`;
      text += "--------------------------------------------------------\n";
    });

    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(text);
    const dlAnchorElem = document.createElement("a");
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `chat-session-${activeSessionId || "log"}.txt`);
    dlAnchorElem.click();
  };

  const downloadHTML = () => {
    let html = `
      <html>
      <head>
        <title>SupportGenie Chat Session Log</title>
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #333; line-height: 1.6; }
          h2 { border-bottom: 2px solid #6366f1; padding-bottom: 10px; color: #312e81; }
          .message { margin-bottom: 25px; padding: 15px; border-radius: 12px; }
          .user { background: #f3f4f6; border-left: 5px solid #9ca3af; }
          .assistant { background: #eef2ff; border-left: 5px solid #6366f1; }
          .meta { font-size: 11px; color: #6b7280; margin-bottom: 5px; font-weight: bold; }
          .content { font-size: 14px; white-space: pre-wrap; }
        </style>
      </head>
      <body>
        <h2>SupportGenie AI Chat Log - Export</h2>
        <p><strong>Session ID:</strong> ${activeSessionId || "N/A"}</p>
        <p><strong>Export Date:</strong> ${new Date().toLocaleString()}</p>
        <hr/>
    `;

    messages.forEach((m) => {
      html += `
        <div class="message ${m.role}">
          <div class="meta">${m.role.toUpperCase()} - ${new Date(m.timestamp).toLocaleTimeString()}</div>
          <div class="content">${m.content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>
        </div>
      `;
    });

    html += "</body></html>";

    const dataStr = "data:text/html;charset=utf-8," + encodeURIComponent(html);
    const dlAnchorElem = document.createElement("a");
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `chat-session-${activeSessionId || "log"}.html`);
    dlAnchorElem.click();
  };

  const suggestedQuestions = [
    "How much is the GenieHub smart home controller?",
    "GenieHub offline support guide",
    "What is the return policy?",
    "Check simulated order status SG-902841"
  ];

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[88vh] bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors border-t border-slate-200/40 dark:border-slate-800/40 relative">
      {/* Sidebar Panel */}
      <div
        className={`${
          sidebarOpen ? "w-80" : "w-0"
        } bg-white dark:bg-slate-900 border-r border-slate-200/60 dark:border-slate-800/60 flex flex-col shrink-0 transition-all duration-300 overflow-hidden z-20 md:relative absolute inset-y-0 left-0 h-full`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800/50 flex flex-col gap-3">
          <Button variant="primary" className="w-full flex items-center justify-center gap-2 py-2" onClick={createNewChat}>
            <Plus size={16} />
            <span>New Chat</span>
          </Button>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search chat titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-500 text-xs text-slate-700 dark:text-slate-350"
            />
          </div>
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
          {filteredSessions.length > 0 ? (
            filteredSessions.map((session) => (
              <div
                key={session.id}
                onClick={() => {
                  setActiveSessionId(session.id);
                  // Close drawer on mobile click
                  if (window.innerWidth < 768) setSidebarOpen(false);
                }}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all ${
                  activeSessionId === session.id
                    ? "bg-brand-500/10 text-brand-600 dark:text-brand-400"
                    : "text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-2 overflow-hidden w-[70%]">
                  <MessageSquare size={14} className="shrink-0" />
                  <span className="truncate">{session.title}</span>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 transition-opacity shrink-0">
                  <button
                    onClick={(e) => triggerRename(e, session)}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                  >
                    <Edit3 size={11} />
                  </button>
                  <button
                    onClick={(e) => triggerDelete(e, session)}
                    className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-red-500"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
              No conversations found.
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        {sessions.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800/50">
            <button
              onClick={clearAllHistory}
              className="w-full text-center text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors"
            >
              Clear Chat History
            </button>
          </div>
        )}
      </div>

      {/* Main chat window container */}
      <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
        {/* Toggle button to pull sidebar */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-[1.1rem] left-4 z-30 p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-750 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <Menu size={16} />
        </button>

        {/* Header toolbar */}
        <div className="h-16 border-b border-slate-200/50 dark:border-slate-800/50 px-16 flex items-center justify-between shrink-0 bg-white/40 dark:bg-slate-950/40 backdrop-blur">
          <div className="overflow-hidden mr-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {activeSessionId
                ? sessions.find((s) => s.id === activeSessionId)?.title || "Active Conversation"
                : "Support Assistant"}
            </h2>
            <p className="text-[10px] text-emerald-500 flex items-center gap-1 mt-0.5 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>AI Executive Online</span>
            </p>
          </div>

          {/* Top control icons */}
          <div className="flex items-center gap-2">
            {/* Audio speaker trigger */}
            <button
              onClick={toggleVoiceOutput}
              title={voiceOutputActive ? "Mute TTS response" : "Read responses aloud"}
              className={`p-2 rounded-xl border transition-colors ${
                voiceOutputActive
                  ? "bg-brand-500/10 border-brand-500/20 text-brand-600 dark:text-brand-400"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-55"
              }`}
            >
              {voiceOutputActive ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            {/* Download Export logs dropdown */}
            {messages.length > 0 && (
              <div className="relative group">
                <button className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 flex items-center gap-1.5 text-xs font-semibold">
                  <Download size={15} />
                  <span className="hidden sm:inline">Export</span>
                </button>
                <div className="absolute right-0 top-10 w-40 glass-card rounded-xl hidden group-hover:block z-30 border border-slate-200 dark:border-slate-800 p-1.5 space-y-1">
                  <button
                    onClick={downloadJSON}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={downloadTXT}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                  >
                    Export TXT Log
                  </button>
                  <button
                    onClick={downloadHTML}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-300"
                  >
                    Export Print HTML
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Message board area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6">
          {messages.length === 0 && !streamingToken ? (
            /* Empty state welcome card */
            <div className="max-w-xl mx-auto text-center space-y-6 pt-10">
              <div className="inline-flex bg-gradient-to-tr from-brand-600 to-indigo-400 p-3 rounded-2xl text-white shadow-lg shadow-brand-500/20">
                <Sparkles size={28} />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Chat with SupportGenie AI</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  I can answer questions regarding smart device configurations (GenieHub offline), refund windows, standard ground deliveries, and trace order statuses.
                </p>
              </div>

              {/* Suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    className="p-3 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl hover:border-brand-500 dark:hover:border-brand-500 transition-all text-left font-medium shadow-sm hover:shadow"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Message logs map */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex items-start gap-4 ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "assistant" && (
                    <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-md shrink-0">
                      SG
                    </div>
                  )}

                  <div className="space-y-1 max-w-[85%]">
                    {/* Message Bubble */}
                    <div
                      className={`px-4 py-3 rounded-2xl border ${
                        m.role === "user"
                          ? "bg-slate-900 border-slate-800 text-white dark:bg-indigo-600 dark:border-indigo-500 dark:text-white"
                          : "bg-indigo-50 border-indigo-100 text-slate-800 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                      }`}
                    >
                      {m.role === "user" ? (
                        <p className="text-sm md:text-base leading-relaxed break-words font-medium">{m.content}</p>
                      ) : (
                        renderMessageContent(m.content)
                      )}
                    </div>

                    {/* Metadata controls for assistant */}
                    {m.role === "assistant" && m.id && (
                      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-0.5">
                        <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => rateMessage(m.id, m.rating === "like" ? "none" : "like")}
                            title="Like response"
                            className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                              m.rating === "like" ? "text-emerald-500 font-bold" : ""
                            }`}
                          >
                            <ThumbsUp size={11} className={m.rating === "like" ? "fill-emerald-500/20" : ""} />
                          </button>
                          <button
                            onClick={() => rateMessage(m.id, m.rating === "dislike" ? "none" : "dislike")}
                            title="Dislike response"
                            className={`p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                              m.rating === "dislike" ? "text-red-500 font-bold" : ""
                            }`}
                          >
                            <ThumbsDown size={11} className={m.rating === "dislike" ? "fill-red-500/20" : ""} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {m.role === "user" && (
                    <div className="w-9 h-9 rounded-xl bg-slate-250 dark:bg-slate-800 border border-slate-350 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white text-xs font-bold shadow-sm shrink-0">
                      U
                    </div>
                  )}
                </div>
              ))}

              {/* Streaming placeholder bubble */}
              {streamingToken && (
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-md shrink-0">
                    SG
                  </div>
                  <div className="max-w-[85%] px-4 py-3 bg-indigo-50 border border-indigo-100 dark:bg-slate-800 dark:border-slate-600 rounded-2xl shadow-sm text-slate-800 dark:text-slate-100">
                    {renderMessageContent(streamingToken)}
                  </div>
                </div>
              )}

              {/* Bot thinking skeletons */}
              {loading && !streamingToken && (
                <div className="flex items-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-md shrink-0">
                    SG
                  </div>
                  <div className="max-w-md w-full p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <div className="typing-indicator pt-2">
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messageEndRef} />
            </div>
          )}
        </div>

        {/* Input Form Area */}
        <div className="p-4 md:p-6 bg-white/20 dark:bg-slate-950/20 border-t border-slate-200/40 dark:border-slate-800/40 shrink-0">
          <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 shadow-sm focus-within:ring-1 focus-within:ring-brand-500">
            
            {/* Speech Microphone button */}
            <button
              onClick={toggleVoiceInput}
              title={voiceInputActive ? "Listening... click to stop" : "Speak message"}
              className={`p-2 rounded-xl transition-colors ${
                voiceInputActive
                  ? "bg-red-500/10 text-red-500 animate-pulse border border-red-500/20"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650"
              }`}
            >
              {voiceInputActive ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            {/* Input message Textarea */}
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              rows={1}
              placeholder="Ask about products, refunds, returns, troubleshooting, shipping..."
              className="flex-1 max-h-32 min-h-[2.5rem] bg-transparent text-sm resize-none focus:outline-none dark:text-white pt-2.5 px-2"
            />

            {/* Control buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              {messages.length > 0 && !loading && (
                <button
                  onClick={handleRegenerate}
                  title="Regenerate last response"
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650"
                >
                  <RefreshCw size={16} />
                </button>
              )}

              <Button
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || loading}
                variant="primary"
                size="sm"
                className="rounded-xl px-3.5 py-2.5"
              >
                <Send size={14} />
              </Button>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-2.5">
            Powered by GPT-4o-mini API with automatic human-escalation safeguards.
          </p>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Conversation Session?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete Chat
            </Button>
          </>
        }
      >
        This will permanently erase all message archives associated with the conversation{" "}
        <strong className="text-slate-900 dark:text-white">"{sessionToDelete?.title}"</strong>. This action is irreversible.
      </Dialog>

      {/* Rename Modal */}
      <Dialog
        isOpen={renameModalOpen}
        onClose={() => setRenameModalOpen(false)}
        title="Rename Conversation Title"
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenameModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirmRename} disabled={!newTitle.trim()}>
              Save Title
            </Button>
          </>
        }
      >
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          label="Conversation Title"
          placeholder="e.g., Refund Inquiries"
          required
        />
      </Dialog>
    </div>
  );
}

import React from "react";
import { Sparkles, Brain, Lock, Server, Cpu } from "lucide-react";

export default function About() {
  const specs = [
    {
      icon: <Brain className="text-brand-500" size={24} />,
      title: "OpenAI GPT-4o-mini",
      desc: "Combines conversational contextual intelligence with domain directives for polite, hallucination-free assistance."
    },
    {
      icon: <Server className="text-emerald-500" size={24} />,
      title: "FastAPI Backend",
      desc: "High-performance Python router supporting asynchronous Server-Sent Events (SSE) streaming connections."
    },
    {
      icon: <Lock className="text-red-500" size={24} />,
      title: "Multi-layered Security",
      desc: "Implements input size validation, prompt injection protection filters, and rolling window IP rate limiters."
    },
    {
      icon: <Cpu className="text-indigo-500" size={24} />,
      title: "SQLite / PostgreSQL ready",
      desc: "Uses SQLAlchemy declarative models enabling zero-config SQLite testing and seamless production PostgreSQL migrations."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex bg-brand-500/10 p-2 rounded-xl text-brand-600 dark:text-brand-400 mb-2">
          <Sparkles size={20} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">About SupportGenie AI</h1>
        <p className="text-slate-650 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          A production-ready full-stack AI customer support solution built with clean, modern software architecture.
        </p>
      </div>

      {/* Info Block */}
      <div className="glass-panel p-8 rounded-3xl space-y-4 border border-slate-200/50 dark:border-slate-800/40">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Our Mission</h3>
        <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed">
          Customer support is the lifeblood of retail and software systems, but long queues and generic answers frustrate users. SupportGenie AI bridges the gap by delivering instantaneous, context-aware chatbot experiences. Built with strict system prompt guardrails, SupportGenie stays on-topic, resolves common setup challenges, traces package statuses, and hands off to humans for edge cases.
        </p>
      </div>

      {/* Tech Stack Grid */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-center text-slate-900 dark:text-white">Architecture & Safety Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {specs.map((spec, idx) => (
            <div key={idx} className="glass-card p-6 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                {spec.icon}
              </div>
              <h4 className="font-bold text-slate-900 dark:text-white text-base">{spec.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-405 leading-relaxed">{spec.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { Sparkles, GitBranch, Shield, Heart } from "lucide-react";

export default function Footer({ setView }) {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800/80 py-12 px-4 transition-colors">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Branding Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView("landing")}>
            <div className="bg-gradient-to-tr from-brand-600 to-indigo-400 p-2 rounded-xl text-white">
              <Sparkles size={16} />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">SupportGenie AI</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Delivering high-fidelity customer support automation for e-commerce, SaaS, and smart-ecosystems.
          </p>
        </div>

        {/* Resources */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            Product Support
          </h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li>
              <button onClick={() => setView("faq")} className="hover:text-brand-500 hover:underline">
                FAQs & Guides
              </button>
            </li>
            <li>
              <button onClick={() => setView("contact")} className="hover:text-brand-500 hover:underline">
                Contact Human Support
              </button>
            </li>
            <li>
              <button onClick={() => setView("about")} className="hover:text-brand-500 hover:underline">
                About Us
              </button>
            </li>
          </ul>
        </div>

        {/* Technical Stack */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            System Specs
          </h4>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 text-xs rounded-md text-slate-500 dark:text-slate-400">
              FastAPI
            </span>
            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 text-xs rounded-md text-slate-500 dark:text-slate-400">
              React + Vite
            </span>
            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 text-xs rounded-md text-slate-500 dark:text-slate-400">
              SQLite
            </span>
            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-900 text-xs rounded-md text-slate-500 dark:text-slate-400">
              OpenAI SSE
            </span>
          </div>
        </div>

        {/* Newsletter / Contact Alert */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Status
          </h4>
          <div className="flex items-center gap-2 text-emerald-500 text-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>All systems operational</span>
          </div>
          <p className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed">
            SupportGenie version 1.0.0. AWS App Runner deployment ready.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-slate-100 dark:border-slate-900/60 flex flex-col items-center gap-4 text-xs text-slate-400 dark:text-slate-500">

        {/* ── Neuro Ninjas credit ── */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-brand-200 dark:border-brand-900/60 bg-brand-50 dark:bg-brand-950/30 shadow-sm">
            <Sparkles size={11} className="text-brand-500" />
            <span
              className="font-semibold tracking-wide bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent"
              style={{ fontFamily: "'Inter', 'Outfit', sans-serif" }}
            >
              Made by Neuro Ninjas
            </span>
            <span className="text-slate-400 dark:text-slate-500">&copy; {new Date().getFullYear()}</span>
          </span>
        </div>

        {/* ── existing bottom row ── */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>&copy; {new Date().getFullYear()} SupportGenie AI. All rights reserved.</span>
          <div className="flex items-center gap-1.5">
            <span>Made with</span>
            <Heart size={10} className="text-red-500 fill-red-500" />
            <span>for smart customer support.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}

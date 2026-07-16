import React, { useState } from "react";
import { Sparkles, Sun, Moon, Menu, X, MessageSquare } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { Button } from "./ui/Button";

export default function Navbar({ currentView, setView }) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { name: "Home", id: "landing" },
    { name: "FAQs", id: "faq" },
    { name: "Contact", id: "contact" },
    { name: "About", id: "about" },
  ];

  const handleNavClick = (id) => {
    setView(id);
    setMobileOpen(false);
  };

  return (
    <nav className="glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNavClick("landing")}>
            <div className="bg-gradient-to-tr from-brand-600 to-indigo-400 p-2 rounded-xl text-white shadow-md shadow-brand-500/20">
              <Sparkles size={20} />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-350 bg-clip-text text-transparent">
              SupportGenie AI
            </span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`text-sm font-medium transition-colors ${
                  currentView === link.id
                    ? "text-brand-600 dark:text-brand-400"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-colors"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* If the current view is chat, we can show a signout button or landing buttons */}
            {currentView === "chat" ? (
              <Button variant="outline" onClick={() => setView("landing")}>
                Sign Out
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => handleNavClick("login")}>
                  Log In
                </Button>
                <Button variant="primary" onClick={() => handleNavClick("signup")}>
                  Sign Up
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-350"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-350"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden glass-panel border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left px-3 py-2 rounded-xl text-sm font-medium ${
                currentView === link.id
                  ? "bg-brand-500/10 text-brand-600 dark:text-brand-400"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {link.name}
            </button>
          ))}
          <hr className="border-slate-200 dark:border-slate-800 my-2" />
          <div className="flex flex-col gap-2 pt-2">
            {currentView === "chat" ? (
              <Button variant="outline" className="w-full" onClick={() => handleNavClick("landing")}>
                Sign Out
              </Button>
            ) : (
              <>
                <Button variant="ghost" className="w-full justify-start" onClick={() => handleNavClick("login")}>
                  Log In
                </Button>
                <Button variant="primary" className="w-full" onClick={() => handleNavClick("signup")}>
                  Sign Up
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

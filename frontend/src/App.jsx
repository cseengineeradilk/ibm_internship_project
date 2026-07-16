import React, { useState } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LandingPage from "./components/LandingPage";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ChatDashboard from "./components/ChatDashboard";
import FaqPage from "./components/FaqPage";
import ContactSupport from "./components/ContactSupport";
import About from "./components/About";

function AppContent() {
  const [view, setView] = useState("landing");

  // Determine current page view to render
  const renderView = () => {
    switch (view) {
      case "landing":
        return <LandingPage setView={setView} />;
      case "login":
        return <Login setView={setView} />;
      case "signup":
        return <Signup setView={setView} />;
      case "chat":
        return <ChatDashboard />;
      case "faq":
        return <FaqPage setView={setView} />;
      case "contact":
        return <ContactSupport />;
      case "about":
        return <About />;
      default:
        return <LandingPage setView={setView} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Navigation Header */}
      <Navbar currentView={view} setView={setView} />

      {/* Main Content Area */}
      <main className="flex-1">
        {renderView()}
      </main>

      {/* Footer (Not displayed inside full-height chat workspace) */}
      {view !== "chat" && <Footer setView={setView} />}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

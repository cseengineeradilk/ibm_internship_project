import React from "react";
import { motion } from "framer-motion";
import { Sparkles, MessageSquare, Zap, Mic, Shield, Star, Users, ArrowRight } from "lucide-react";
import { Button } from "./ui/Button";

export default function LandingPage({ setView }) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  const features = [
    {
      icon: <Zap className="text-amber-500" size={24} />,
      title: "Zero Latency Streaming",
      desc: "Get instant answers with server-sent event responses that stream in character-by-character."
    },
    {
      icon: <Mic className="text-blue-500" size={24} />,
      title: "Voice Input & Output",
      desc: "Speak naturally using standard browser voice recognition, and hear the responses spoken back."
    },
    {
      icon: <MessageSquare className="text-emerald-500" size={24} />,
      title: "Smart Session Memory",
      desc: "Maintains history context so customers never have to repeat themselves during follow-up."
    },
    {
      icon: <Shield className="text-brand-500" size={24} />,
      title: "Enterprise Security",
      desc: "Robust input sanitation, rate-limiting, and protection against prompt injection jailbreaks."
    }
  ];

  const steps = [
    { num: "01", title: "Select standard policy topics", desc: "Choose from pricing chips or type custom troubleshooting concerns directly." },
    { num: "02", title: "Intelligent diagnosis", desc: "SupportGenie cross-references hardware manuals and shipping logistics databases." },
    { num: "03", title: "Resolve or Escalate", desc: "Solves your queries automatically, or prompts options to contact human agents." }
  ];

  const testimonials = [
    {
      quote: "SupportGenie cut down our average response time by 90%. Customers get immediate instructions for restoring Hub connections.",
      author: "Sarah Jenkins",
      role: "VP of Support, SmartHome Retail",
      rating: 5
    },
    {
      quote: "The voice feature and PDF export make customer interaction feel incredibly polished. Truly a next-generation chat assistant.",
      author: "David Vance",
      role: "Founder, SaaSAuto Technologies",
      rating: 5
    }
  ];

  return (
    <div className="space-y-24 pb-20 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-4 max-w-7xl mx-auto flex flex-col items-center text-center space-y-8">
        {/* Dynamic Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-500/10 blur-[120px] rounded-full -z-10 dark:bg-brand-500/5" />
        
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-semibold"
        >
          <Sparkles size={12} />
          <span>Next Generation Customer Service</span>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl text-slate-900 dark:text-white leading-tight"
        >
          Meet the AI support chatbot that{" "}
          <span className="bg-gradient-to-r from-brand-600 to-indigo-400 bg-clip-text text-transparent">
            actually works
          </span>
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-lg text-slate-650 dark:text-slate-400 max-w-2xl leading-relaxed"
        >
          SupportGenie AI provides real-time smart troubleshooting, product information, and order tracking queries with premium response streaming.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-xs sm:max-w-md"
        >
          <Button variant="primary" size="lg" className="w-full sm:w-auto flex items-center gap-2 group" onClick={() => setView("chat")}>
            Start Free Chat <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Button>
          <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={() => setView("faq")}>
            Explore FAQ Docs
          </Button>
        </motion.div>

        {/* Dashboard Preview mockup */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.7 }}
          className="w-full max-w-4xl pt-8"
        >
          <div className="relative glass-card rounded-2xl overflow-hidden shadow-2xl p-1 bg-slate-900/5 dark:bg-white/5">
            <div className="bg-slate-950 rounded-xl overflow-hidden aspect-[16/9] flex flex-col">
              {/* Window Header */}
              <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-800">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500/80" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-xs text-slate-500 font-mono">supportgenie-app.local</span>
                <span className="w-3" />
              </div>
              {/* Mock Chat body */}
              <div className="flex-1 p-6 space-y-6 flex flex-col justify-end text-left font-sans select-none">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white text-xs font-bold">U</div>
                  <div className="bg-slate-900 border border-slate-800 text-slate-200 px-4 py-2.5 rounded-2xl max-w-md text-sm">
                    How do I reset my GenieHub device? It went offline.
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">SG</div>
                  <div className="bg-indigo-950/40 border border-indigo-900/60 text-slate-200 px-4 py-2.5 rounded-2xl max-w-xl text-sm space-y-2">
                    <p>To reset your **GenieHub** controller:</p>
                    <ul className="list-disc list-inside space-y-1 text-slate-350">
                      <li>Unplug the power cable, wait 15 seconds, and reconnect.</li>
                      <li>Check if Wi-Fi is broadcasting on **2.4GHz**.</li>
                      <li>Hold the rear pinhole reset button for 5 seconds using a paperclip.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="bg-slate-100/50 dark:bg-slate-950/40 py-20 border-y border-slate-200/50 dark:border-slate-900/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Built for Premium Support</h2>
            <p className="text-slate-650 dark:text-slate-400 max-w-xl mx-auto">
              Everything required to manage customer queries at scale with maximum safety.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="glass-card glass-card-hover p-6 rounded-2xl space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {feat.icon}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">{feat.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="max-w-7xl mx-auto px-4 space-y-16">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Seamless Integration</h2>
          <p className="text-slate-650 dark:text-slate-400 max-w-xl mx-auto">
            From first query to full resolution in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          {steps.map((step, idx) => (
            <div key={idx} className="relative space-y-4 p-6 glass-panel rounded-2xl">
              <span className="text-5xl font-black text-brand-500/10 dark:text-brand-500/5 absolute top-4 right-4">
                {step.num}
              </span>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">{step.title}</h3>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden bg-gradient-to-tr from-brand-600/5 to-indigo-600/5 border border-brand-500/10">
          <div className="absolute -top-12 -left-12 w-48 h-48 bg-brand-500/10 rounded-full blur-[80px]" />
          <div className="relative space-y-8">
            <div className="flex justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="text-amber-400 fill-amber-400" size={18} />
              ))}
            </div>
            <p className="text-xl md:text-2xl font-medium text-slate-800 dark:text-slate-200 text-center italic leading-relaxed">
              "{testimonials[0].quote}"
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
                SJ
              </div>
              <div className="text-left">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{testimonials[0].author}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">{testimonials[0].role}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-8 py-10">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Ready to automate your support?
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Unlock instantaneous resolutions for customers. Deploy our dockerized stack on AWS App Runner in minutes.
        </p>
        <div className="flex justify-center gap-4">
          <Button variant="primary" size="lg" onClick={() => setView("chat")}>
            Launch Chat Widget
          </Button>
          <Button variant="outline" size="lg" onClick={() => setView("contact")}>
            Contact Sales
          </Button>
        </div>
      </section>
    </div>
  );
}

import React, { useState } from "react";
import { Search, ChevronDown, ChevronUp, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "./ui/Button";

export default function FaqPage({ setView }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIndex, setExpandedIndex] = useState(null);

  const faqs = [
    {
      category: "Pricing & Plans",
      question: "What products do you offer and what are their prices?",
      answer: "We offer three primary smart devices: GenieHub ($149), GenieLock ($199), and GenieLight ($29). We also offer a Premium SaaS cloud automation subscription for $19/month or $180/year (saves $48 annually)."
    },
    {
      category: "Shipping & Delivery",
      question: "How long does shipping take and is it free?",
      answer: "Ground shipping (3-5 business days) is FREE for orders over $50. Otherwise, standard shipping is $5.99. Express shipping (1-2 business days) is $14.99, and International shipping (7-14 business days) is a flat rate of $24.99."
    },
    {
      category: "Refunds & Cancellations",
      question: "What is your refund policy?",
      answer: "We offer a 30-day money-back guarantee on physical smart devices (GenieHub, GenieLock, GenieLight) with free return shipping inside the original packaging. SaaS subscriptions have a full 7-day refund window; cancellations after 7 days stop auto-renewal but are not eligible for partial refunds."
    },
    {
      category: "Device Troubleshooting",
      question: "My GenieHub went offline. How do I fix it?",
      answer: "First, unplug the power cable, wait 15 seconds, and plug it back in. Ensure your Wi-Fi is broadcasting on a 2.4GHz frequency. If the LED stays red, insert a paperclip into the reset pinhole on the back for 5 seconds to restore defaults."
    },
    {
      category: "Device Troubleshooting",
      question: "How do I pair my GenieLock?",
      answer: "Enable Bluetooth on your phone, stand within 3 feet of the GenieLock, open the SupportGenie app, and click '+ Device'. If pairing fails, check that the 4 AA batteries are fresh."
    }
  ];

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExpand = (idx) => {
    setExpandedIndex(expandedIndex === idx ? null : idx);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Help Center & FAQ</h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Find instant answers to policies, shipping terms, and hardware troubleshooting guides.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto">
        <Search className="absolute left-4 top-3 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search FAQs, device guides, or refunds..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all shadow-sm dark:text-white text-sm"
        />
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-4">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleExpand(idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-medium text-slate-900 dark:text-white hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                      {faq.category}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold">{faq.question}</h3>
                  </div>
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                
                {isExpanded && (
                  <div className="px-6 pb-5 pt-1 text-sm text-slate-650 dark:text-slate-355 leading-relaxed border-t border-slate-100 dark:border-slate-800/40 bg-slate-50/20 dark:bg-slate-900/10">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center p-8 bg-slate-100/50 dark:bg-slate-900/30 rounded-2xl text-slate-500 dark:text-slate-400">
            <AlertCircle className="mx-auto text-slate-450 mb-2" size={24} />
            <span>No FAQs match your search query. Try another keyword.</span>
          </div>
        )}
      </div>

      {/* AI Help CTA Card */}
      <div className="glass-card bg-gradient-to-tr from-brand-600/5 to-indigo-600/5 p-6 rounded-2xl border border-brand-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center gap-1.5 justify-center sm:justify-start font-bold text-slate-900 dark:text-white text-sm">
            <Sparkles size={16} className="text-brand-500" />
            <span>Need personalized support?</span>
          </div>
          <p className="text-xs text-slate-550 dark:text-slate-400">
            Chat with SupportGenie AI to track orders, reset passwords, or troubleshoot instantly.
          </p>
        </div>
        <Button variant="primary" onClick={() => setView("chat")} className="whitespace-nowrap">
          Open AI Chatbot
        </Button>
      </div>
    </div>
  );
}

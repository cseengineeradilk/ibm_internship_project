import React, { useState } from "react";
import { Mail, Phone, Clock, Send, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export default function ContactSupport() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!formData.name.trim()) tempErrors.name = "Name is required.";
    if (!formData.email) tempErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) tempErrors.email = "Invalid email format.";
    if (!formData.subject.trim()) tempErrors.subject = "Subject is required.";
    if (!formData.message.trim()) tempErrors.message = "Message cannot be empty.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 1200);
  };

  const contacts = [
    {
      icon: <Mail className="text-brand-500" size={20} />,
      title: "Email Ticket",
      value: "support@supportgenie.ai",
      desc: "Response within 2 hours"
    },
    {
      icon: <Phone className="text-indigo-500" size={20} />,
      title: "Phone Support",
      value: "1-800-555-GENIE",
      desc: "Toll-free hotlines"
    },
    {
      icon: <Clock className="text-amber-500" size={20} />,
      title: "Operating Hours",
      value: "Mon - Fri, 9AM - 6PM EST",
      desc: "Live agent responses"
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">Contact Our Team</h1>
        <p className="text-slate-650 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          Can't resolve your problem via AI? Submit a ticket or reach out using channels below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Info Cards */}
        {contacts.map((contact, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl flex items-center gap-4 border border-slate-200/50 dark:border-slate-800/40">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 flex items-center justify-center shrink-0">
              {contact.icon}
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {contact.title}
              </h4>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{contact.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{contact.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Ticket form */}
      <div className="glass-card max-w-2xl mx-auto rounded-3xl p-8 border border-slate-200/50 dark:border-slate-800/40">
        {submitted ? (
          <div className="text-center py-8 space-y-4">
            <div className="inline-flex text-emerald-500 bg-emerald-500/10 p-3 rounded-full">
              <CheckCircle2 size={36} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Support Ticket Submitted!</h3>
            <p className="text-sm text-slate-600 dark:text-slate-450 max-w-md mx-auto">
              Thank you for contacting SupportGenie. A human support representative has been assigned to your ticket and will email you shortly. Reference ID: **SG-TK-{Math.floor(100000 + Math.random() * 900000)}**.
            </p>
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              Send Another Ticket
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                type="text"
                name="name"
                label="Full Name"
                placeholder="Jane Doe"
                value={formData.name}
                onChange={handleInputChange}
                error={errors.name}
                required
              />
              <Input
                type="email"
                name="email"
                label="Email Address"
                placeholder="jane@example.com"
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                required
              />
            </div>

            <Input
              type="text"
              name="subject"
              label="Subject / Topic"
              placeholder="GenieLock fails to pair on Android"
              value={formData.subject}
              onChange={handleInputChange}
              error={errors.subject}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Support Ticket Details
              </label>
              <textarea
                name="message"
                rows={5}
                placeholder="Please describe your hardware model, error codes, and troubleshooting steps you've tried..."
                value={formData.message}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 text-sm bg-slate-100/50 dark:bg-slate-800/40 border ${
                  errors.message
                    ? "border-red-500 focus:ring-red-500/50"
                    : "border-slate-200 dark:border-slate-700/60 focus:ring-brand-500/50 focus:border-brand-505"
                } rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 dark:text-white`}
                required
              />
              {errors.message && (
                <span className="text-xs text-red-500 mt-1 block">{errors.message}</span>
              )}
            </div>

            <Button type="submit" variant="primary" className="w-full py-2.5 flex items-center justify-center gap-2" disabled={loading}>
              <Send size={16} />
              {loading ? "Registering Support Ticket..." : "Submit Support Ticket"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

import React, { useState } from "react";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export default function Signup({ setView }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const tempErrors = {};
    if (!username) tempErrors.username = "Username is required.";
    else if (username.length < 3) tempErrors.username = "Must be at least 3 characters.";
    if (!email) tempErrors.email = "Email address is required.";
    else if (!/\S+@\S+\.\S+/.test(email)) tempErrors.email = "Invalid email format.";
    if (!password) tempErrors.password = "Password is required.";
    else if (password.length < 6) tempErrors.password = "Password must be at least 6 characters.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    // Simulate API registration delay
    setTimeout(() => {
      setLoading(false);
      localStorage.setItem("authToken", "mock-session-token");
      setView("chat");
    }, 1200);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-brand-500/10 blur-[100px] rounded-full -z-10" />

      <div className="w-full max-w-md glass-card rounded-3xl p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex bg-brand-600 p-2.5 rounded-2xl text-white shadow-lg shadow-brand-500/20 mb-2">
            <Sparkles size={22} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Create Account</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sign up to start managing customer support sessions
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            label="Username"
            placeholder="johndoe"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={errors.username}
            required
          />

          <Input
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-[2.2rem] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 leading-relaxed">
            By signing up, you agree to our 30-day money-back guarantee terms and standard SaaS user policies.
          </div>

          <Button type="submit" variant="primary" className="w-full py-2.5" disabled={loading}>
            {loading ? "Creating secure profile..." : "Register Now"}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 dark:text-slate-450 border-t border-slate-100 dark:border-slate-800/80 pt-4">
          Already have an account?{" "}
          <button onClick={() => setView("login")} className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Log In
          </button>
        </div>
      </div>
    </div>
  );
}

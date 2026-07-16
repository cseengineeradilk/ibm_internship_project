import React from "react";

export function Input({
  type = "text",
  label = "",
  error = "",
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
          {label}
        </label>
      )}
      <input
        type={type}
        className={`w-full px-4 py-2 text-sm bg-slate-100/50 dark:bg-slate-800/40 border ${
          error
            ? "border-red-500 focus:ring-red-500/50 focus:border-red-500"
            : "border-slate-200 dark:border-slate-700/60 focus:ring-brand-500/50 focus:border-brand-500"
        } rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 dark:text-white ${className}`}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500 mt-1 block">{error}</span>
      )}
    </div>
  );
}

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

export function Dialog({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = ""
}) {
  // Prevent scrolling behind the modal
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className={`relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 overflow-hidden transform scale-100 transition-all duration-300 z-10 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="mb-6 text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
          {children}
        </div>

        {/* Footer */}
        {footer !== undefined ? (
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
            {footer}
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={onClose}>
              Confirm
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

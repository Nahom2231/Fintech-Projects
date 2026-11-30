import React from "react";
import { useTheme } from "../../context/ThemeContext";

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div id="theme-toggle-container" className="theme-toggle-container inline-flex items-center">
      <button
        id="theme-toggle"
        type="button"
        onClick={toggleTheme}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-all cursor-pointer group ${
          isDark
            ? "bg-slate-800/90 hover:bg-slate-800 border-slate-700 text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.15)]"
            : "bg-slate-100 hover:bg-slate-200/80 border-slate-300 text-slate-700 shadow-xs"
        } ${className}`}
        aria-label="Toggle theme mode"
      >
        {/* Sparkling particle icon */}
        <span className="relative flex items-center justify-center">
          {isDark ? (
            <>
              {/* Moon Icon with sparkles */}
              <svg className="w-4 h-4 transition-transform group-hover:rotate-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span className="absolute -top-1 -right-1 text-[8px] animate-sparkle">✦</span>
            </>
          ) : (
            <>
              {/* Sun Icon with radiating rays */}
              <svg className="w-4 h-4 text-amber-500 transition-transform group-hover:rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <span className="absolute -top-1 -right-1 text-[8px] text-amber-400 animate-sparkle-fast">✦</span>
            </>
          )}
        </span>
        <span className="text-[11px] font-semibold tracking-wide">
          {isDark ? "Dark" : "Light"}
        </span>
      </button>
    </div>
  );
};

export default ThemeToggle;

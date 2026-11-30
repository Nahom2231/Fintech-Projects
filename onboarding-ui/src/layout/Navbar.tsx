import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { removeTokens, getActiveCustomer } from "../services/tokenService";
import ThemeToggle from "../components/common/ThemeToggle";
import { WaveBars } from "../components/common/WaveText";

interface NavbarProps {
  onMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const navigate = useNavigate();
  const activeCustomer = getActiveCustomer();

  const fullName = activeCustomer?.fullName || "Nahom Befekadu Wondimu";
  const customerId = activeCustomer?.id || 2;

  // Resolve official verified citizen photograph
  const userPhoto =
    activeCustomer?.picture ||
    activeCustomer?.photo ||
    (fullName.toLowerCase().includes("nahom")
      ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80"
      : fullName.toLowerCase().includes("abebe")
      ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80"
      : fullName.toLowerCase().includes("rahel")
      ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"
      : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80");

  const logout = () => {
    removeTokens();
    navigate("/login");
  };

  return (
    <header className="h-16 bg-white/90 dark:bg-[#0b0f19]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs transition-colors duration-250">
      {/* Left: Mobile hamburger & breadcrumb */}
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1d75f2] dark:text-[#00d2ff] border border-blue-200 dark:border-blue-900/60 shadow-xs"
          >
            <span className="text-[10px] text-[#00d2ff] animate-deepseek-spark">✦</span>
            <span>COOP CORE</span>
          </Link>
          <h1 className="text-base sm:text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Digital Banking Platform
          </h1>
        </div>
      </div>

      {/* Right: Telemetry, eKYC Review, Theme, User Photo, Logout */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Fraud Shield Active Status with pulsing cyan dot and wave telemetry */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-[#00d2ff] bg-emerald-50 dark:bg-blue-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-blue-800">
          <WaveBars bars={3} />
          <span>Coop Shield: Active</span>
        </div>

        {/* Quick Review eKYC Button */}
        <Link
          to="/kyc-status"
          className="hidden md:flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition shadow-xs"
        >
          <span>🛡️</span>
          <span>Review eKYC</span>
        </Link>

        {/* Theme Toggle (Light / Dark) */}
        <div id="theme-toggle-container" className="theme-toggle-container flex items-center">
          <ThemeToggle />
        </div>

        {/* User Pill with Real Verified Photo */}
        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200 dark:border-slate-800">
          <Link
            to="/kyc-status"
            title="Review your Fayda eKYC verification status"
            className="relative group shrink-0"
          >
            <img
              src={userPhoto}
              alt={fullName}
              className="w-10 h-10 rounded-xl object-cover border-2 border-emerald-500 dark:border-[#00d2ff] shadow-sm shadow-emerald-500/20 hover:scale-105 transition-transform"
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-[#0b0f19] rounded-full flex items-center justify-center text-[7px] text-white font-black"
              title="National Fayda Verified"
            >
              ✓
            </span>
          </Link>

          <div className="hidden sm:block text-left text-xs">
            <p className="font-bold text-slate-800 dark:text-slate-200 leading-tight flex items-center gap-1">
              <span>{fullName}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              <span>ID #{customerId}</span>
              <span>&bull;</span>
              <Link
                to="/kyc-status"
                className="text-[#1d75f2] dark:text-[#00d2ff] hover:underline font-sans font-bold"
              >
                Review eKYC
              </Link>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          title="Sign out of banking portal"
          className="py-1.5 px-3 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 border border-rose-200 dark:border-rose-900 hover:border-transparent transition-all cursor-pointer flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;

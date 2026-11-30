import React from "react";
import { NavLink } from "react-router-dom";
import { WaveText, WaveBars } from "../components/common/WaveText";

interface SidebarProps {
  isMobileOpen?: boolean;
  onClose?: () => void;
}

const navItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    to: "/accounts",
    label: "Accounts",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    to: "/transfers",
    label: "Transfers",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    to: "/transactions",
    label: "Transactions",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    to: "/mini-statement",
    label: "Mini Statement",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    to: "/statement",
    label: "Account Statement",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    to: "/security",
    label: "Security Shield",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    to: "/kyc-status",
    label: "Fayda eKYC Review",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    to: "/profile",
    label: "Profile",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onClose }) => {
  const sidebarContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* DeepSeek Brand Header */}
        <div className="flex items-center justify-between pb-5 mb-5 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1d75f2] via-[#00a3ff] to-[#00d2ff] flex items-center justify-center font-black text-white shadow-md shadow-[#1d75f2]/25 text-sm">
              CB
              <span className="absolute -top-1 -right-1 text-[9px] text-[#00d2ff] animate-deepseek-spark">✦</span>
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 dark:text-white text-sm tracking-tight leading-tight">
                Coop Digital Bank
              </h2>
              <span className="text-[10px] font-black text-[#1d75f2] dark:text-[#00d2ff] uppercase tracking-wider block">
                <WaveText text="DIGITAL BANKING CORE" />
              </span>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="md:hidden text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg text-sm cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* DeepSeek Tech Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? "bg-[#1d75f2] text-white shadow-md shadow-[#1d75f2]/30 ring-1 ring-[#00d2ff]/40"
                    : "text-slate-600 dark:text-slate-300 hover:bg-[#1d75f2]/10 hover:text-[#1d75f2] dark:hover:text-[#00d2ff] dark:hover:bg-[#111827]"
                }`
              }
            >
              <span className="opacity-90">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* DeepSeek Telemetry Core Status Pill */}
      <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-[#111827] dark:to-[#0f172a] rounded-2xl p-3.5 flex items-center gap-3 border border-blue-200/80 dark:border-blue-900/40 shadow-xs relative overflow-hidden group">
          <WaveBars bars={3} className="shrink-0" />
          <div className="text-xs">
            <p className="font-extrabold text-slate-900 dark:text-white text-[11px] flex items-center gap-1.5">
              <span>Autonomous Shield Core</span>
              <span className="text-[9px] text-[#00d2ff] animate-deepseek-spark">✦</span>
            </p>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] font-mono">Zero-Trust Ledger &bull; Active</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="w-64 hidden md:block bg-white dark:bg-[#0b0f19] text-slate-900 dark:text-white min-h-screen p-4 shrink-0 border-r border-slate-200/90 dark:border-slate-800/90 sticky top-0 h-screen z-20 transition-colors duration-250 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#0b0f19]/70 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <aside className="relative w-72 max-w-[80vw] bg-white dark:bg-[#0b0f19] text-slate-900 dark:text-white min-h-screen p-5 shadow-2xl z-10 flex flex-col justify-between transition-colors duration-250">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;

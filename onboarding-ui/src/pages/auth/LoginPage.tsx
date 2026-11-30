import React from "react";
import { Link, useNavigate } from "react-router-dom";
import LoginForm from "../../components/forms/LoginForm";
import ThemeToggle from "../../components/common/ThemeToggle";
import { WaveText, WaveBars } from "../../components/common/WaveText";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 selection:bg-[#1d75f2] selection:text-white relative overflow-hidden transition-colors duration-300">
      {/* Ambient DeepSeek background mesh & grid */}
      <div className="absolute inset-0 bg-deepseek-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-[#1d75f2]/15 via-[#00d2ff]/10 to-transparent rounded-full blur-3xl pointer-events-none animate-deepseek-glow" />

      {/* Top Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between py-3 relative z-10">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-black text-white shadow-md shadow-[#1d75f2]/20 text-sm">
            CB
            <span className="absolute -top-1 -right-1 text-[9px] text-[#00d2ff] animate-deepseek-spark">✦</span>
          </div>
          <div>
            <span className="font-extrabold text-slate-900 dark:text-white text-sm block">Coop Digital Bank</span>
            <div className="flex items-center gap-1 mt-0.5">
              <WaveText text="COOP SECURE PORTAL" className="text-[10px] font-black tracking-wider" gradient={true} />
              <WaveBars bars={3} className="ml-1" />
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/"
            className="text-xs font-semibold text-slate-600 hover:text-[#1d75f2] dark:text-slate-400 dark:hover:text-[#00d2ff] transition-colors flex items-center gap-1.5"
          >
            <span>&larr;</span>
            <span>Back to Home</span>
          </Link>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="max-w-md w-full mx-auto my-auto py-8 relative z-10">
        <div className="bg-white/95 dark:bg-[#0f172a]/95 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/80 dark:border-[#1d75f2]/30 text-slate-900 dark:text-slate-100 relative overflow-hidden deepseek-card">
          <span className="absolute top-4 right-4 text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>

          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1d75f2]/10 to-[#00d2ff]/10 dark:from-[#1d75f2]/20 dark:to-[#00d2ff]/20 text-[#1d75f2] dark:text-[#00d2ff] flex items-center justify-center font-bold text-xl mx-auto mb-3 border border-[#1d75f2]/20 shadow-xs">
              <svg className="w-6 h-6 text-[#1d75f2] dark:text-[#00d2ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-1.5">
              <WaveText text="Sign In to Banking Portal" />
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Protected by Coop Shield™ autonomous device intelligence
            </p>
          </div>

          <LoginForm onSuccess={() => navigate("/dashboard")} />
        </div>
      </div>

      {/* Official Security Footer */}
      <footer className="max-w-5xl w-full mx-auto py-4 text-center text-xs text-slate-500 dark:text-slate-400 relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800/80 pt-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Coop Bank Core &bull; Ethiopian National ID (Fayda) Certified Gateway</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>EthSwitch Interoperable</span>
          <span>&bull;</span>
          <span>AES-256-GCM End-to-End Encrypted</span>
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;

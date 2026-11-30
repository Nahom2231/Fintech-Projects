import React, { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import Sidebar from "../../layout/Sidebar";
import Navbar from "../../layout/Navbar";

export const DashboardLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-250 relative overflow-x-hidden">
      {/* DeepSeek Electric Cyber Ambient Lighting */}
      <div className="fixed top-0 right-1/4 w-[480px] h-[480px] bg-gradient-to-tr from-[#1d75f2]/15 to-[#00d2ff]/15 rounded-full blur-3xl pointer-events-none animate-aurora" />
      <div
        className="fixed bottom-10 left-1/3 w-[420px] h-[420px] bg-gradient-to-tr from-[#00d2ff]/12 to-[#6366f1]/15 rounded-full blur-3xl pointer-events-none animate-aurora"
        style={{ animationDelay: "-6s" }}
      />

      <div className="flex flex-1">
        {/* Sidebar (Desktop + Mobile drawer) */}
        <Sidebar
          isMobileOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 relative z-10">
          <Navbar onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
            <Outlet />
          </main>

          {/* Universal Official Banking Platform Footer */}
          <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#0b0f19]/90 backdrop-blur-md px-4 sm:px-8 py-8 text-xs text-slate-600 dark:text-slate-400">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Telemetry Core Status Strip */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
                  <span className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                    Core Banking Ledger: <span className="text-emerald-600 dark:text-emerald-400 font-mono">ONLINE &bull; 99.99% Uptime</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-medium">
                  <span className="text-slate-700 dark:text-slate-300">
                    TPS: <strong className="text-[#1d75f2] dark:text-[#00d2ff]">1,420 tx/s</strong>
                  </span>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    Fayda NIDP Ping: <strong className="text-emerald-600 dark:text-emerald-400">18 ms</strong>
                  </span>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    EthSwitch Rail: <strong className="text-indigo-600 dark:text-indigo-400">Interconnected</strong>
                  </span>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
                  <span className="text-slate-700 dark:text-slate-300">
                    Ledger Cipher: <strong className="text-[#00d2ff]">AES-256-GCM</strong>
                  </span>
                </div>
              </div>

              {/* Bank Metadata Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-black text-white text-xs shadow-md">
                      CB
                    </div>
                    <span className="font-black text-slate-900 dark:text-white text-sm sm:text-base tracking-tight">
                      Cooperative Bank of Oromia (Coop Bank)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg font-medium">
                    Autonomous Next-Generation Digital Banking &amp; Self-Onboarding Platform. Integrated with the Ethiopian National Identity Program (NIDP / Fayda eSignet MOSIP 1.2) for zero-branch instant account provisioning.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      🏛️ Regulated by National Bank of Ethiopia (NBE)
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      🔒 ISO/IEC 27001 Certified
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      💳 PCI-DSS Level 1
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Platform Navigation
                  </h4>
                  <ul className="space-y-1.5 text-xs font-medium">
                    <li>
                      <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff] transition">
                        Core Ledger Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link to="/accounts" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff] transition">
                        Deposit Accounts &amp; Cards
                      </Link>
                    </li>
                    <li>
                      <Link to="/transfers" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff] transition">
                        RTGS Money Transfers
                      </Link>
                    </li>
                    <li>
                      <Link to="/self-onboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff] transition">
                        Fayda National Self-Onboarding
                      </Link>
                    </li>
                    <li>
                      <Link to="/security-shield" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff] transition">
                        Autonomous Security Shield
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                    Client Support &amp; Hotline
                  </h4>
                  <ul className="space-y-1.5 text-xs font-medium">
                    <li className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
                      <span>📞 24/7 Toll-Free:</span>
                      <span className="text-[#1d75f2] dark:text-[#00d2ff] font-mono">924 / +251 115 150 229</span>
                    </li>
                    <li className="text-slate-600 dark:text-slate-400">
                      Finfinne Main Branch, Addis Ababa, Ethiopia
                    </li>
                    <li className="text-slate-600 dark:text-slate-400 font-mono">
                      SWIFT: COOPETAA
                    </li>
                    <li className="pt-1">
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        ● Direct Support Agents Online
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Copyright and Legal Bar */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <p>
                  &copy; {new Date().getFullYear()} Cooperative Bank of Oromia S.C. All rights reserved.
                </p>
                <div className="flex items-center gap-4 text-xs">
                  <span className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer">
                    Privacy Policy
                  </span>
                  <span>&bull;</span>
                  <span className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer">
                    Terms of Banking Service
                  </span>
                  <span>&bull;</span>
                  <span className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer">
                    Fayda NIDP Disclosures
                  </span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;

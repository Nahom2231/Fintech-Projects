import React from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle";
import { WaveBars } from "../components/common/WaveText";

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100 flex flex-col selection:bg-[#1d75f2] selection:text-white relative overflow-hidden transition-colors duration-250">
      {/* Ambient Tech Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[620px] pointer-events-none overflow-hidden -z-0">
        <div className="absolute top-10 left-1/4 w-[520px] h-[520px] bg-gradient-to-tr from-[#1d75f2]/20 to-[#00d2ff]/20 rounded-full blur-3xl" />
        <div className="absolute top-24 right-1/4 w-[480px] h-[480px] bg-gradient-to-tr from-[#00d2ff]/15 to-[#6366f1]/20 rounded-full blur-3xl" />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-deepseek-grid opacity-75 pointer-events-none -z-0" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/85 dark:bg-[#0b0f19]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-6 py-4 transition-colors">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1d75f2] via-[#00a3ff] to-[#00d2ff] flex items-center justify-center font-black text-white shadow-md shadow-[#1d75f2]/25 text-sm">
              CB
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight block">
                Coop Digital Bank
              </span>
              <span className="text-[10px] font-black text-[#1d75f2] dark:text-[#00d2ff] uppercase tracking-widest block">
                INTELLIGENT SELF-ONBOARDING CORE
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/login"
              className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/self-onboard"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] hover:to-[#0092e6] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/25 transition-all cursor-pointer flex items-center gap-1.5 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Self-Onboard Now</span>
              <span className="text-[#00d2ff] text-[10px]">&rarr;</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-6 z-10">
        <div className="max-w-5xl mx-auto text-center space-y-7">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 dark:bg-[#111827] border border-blue-200 dark:border-blue-900/60 text-[#1d75f2] dark:text-[#00d2ff] text-xs font-bold shadow-xs">
            <WaveBars bars={4} />
            <span>Coop Bank &times; Ethiopian National Identity (Fayda eSignet) Core</span>
          </div>

          {/* Heading with "Autonomous Banking Intelligence" guaranteed on one single line */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15] max-w-5xl mx-auto">
            <span className="block whitespace-nowrap">Autonomous Banking Intelligence</span>
            <span className="block wave-text-gradient mt-1">Powered by Zero-Trust Core</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
            Next-generation remote self-onboarding for outside citizens. Connect directly to Ethiopia's National Identity Program (NIDP / Fayda eSignet), verify your civil identity in seconds, and open an active bank account without stepping into a branch.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/self-onboard"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#1d75f2] via-[#00a3ff] to-[#1d75f2] hover:from-[#1565d8] text-white font-black text-sm shadow-lg shadow-[#1d75f2]/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>⚡ Open Bank Account (Self-Onboard)</span>
              <span>&rarr;</span>
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 dark:bg-[#111827] dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-800 font-bold text-sm transition-all flex items-center justify-center shadow-xs"
            >
              Sign In to Existing Account
            </Link>
          </div>
        </div>
      </section>

      {/* Advanced Visual Platform Showcase */}
      <section className="py-16 px-6 relative z-10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-[#1d75f2] dark:text-[#00d2ff]">
              Engineered for Complete Remote Customer Acquisition
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Modern Self-Onboarding Capabilities
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium">
              A comprehensive banking technology stack designed for unbanked and remote citizens across Ethiopia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Feature 1: Digital Self-Onboarding */}
            <div className="group rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg hover:shadow-xl transition-all flex flex-col">
              <div className="h-56 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80"
                  alt="Digital Banking Self-Onboarding"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-6">
                  <span className="px-3 py-1 rounded-xl bg-blue-500/90 text-white font-bold text-xs backdrop-blur-md">
                    Zero Branch Visits
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 space-y-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  100% Branchless Self-Onboarding
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Remote customers register themselves from their mobile devices or laptops anytime, anywhere. Automated demographic clearance provisions active retail accounts in under 3 minutes without paper documents or branch queues.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-bold text-[#1d75f2] dark:text-[#00d2ff]">
                  <Link to="/self-onboard" className="hover:underline flex items-center gap-1">
                    <span>Try Self-Onboarding Flow</span>
                    <span>&rarr;</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Feature 2: National Fayda eSignet Integration */}
            <div className="group rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg hover:shadow-xl transition-all flex flex-col">
              <div className="h-56 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1618042164219-62c820f10723?w=800&auto=format&fit=crop&q=80"
                  alt="Biometric eKYC Verification"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-6">
                  <span className="px-3 py-1 rounded-xl bg-emerald-500/90 text-white font-bold text-xs backdrop-blur-md">
                    Fayda eSignet &bull; MOSIP 1.2
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 space-y-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Official Fayda National eKYC Integration
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Integrated with Cooperative Bank of Oromia's eSignet OIDC gateway. Cross-matches applicant data with the Ethiopian National Identity Program (NIDP) civil registry with cryptographic Verhoeff $D_5$ validation to eliminate identity theft.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <span>✓ Live National Identity Clearance</span>
                </div>
              </div>
            </div>

            {/* Feature 3: Multi-Package Accounts & Cards */}
            <div className="group rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg hover:shadow-xl transition-all flex flex-col">
              <div className="h-56 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80"
                  alt="Instant Virtual Card Issuance"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-6">
                  <span className="px-3 py-1 rounded-xl bg-indigo-500/90 text-white font-bold text-xs backdrop-blur-md">
                    Instant Virtual Cards
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 space-y-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Multi-Tier Accounts &amp; Digital Cards
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Choose from tailored banking packages including Coop Smart Savings, Gammee Youth, Sinqee Women's Empowerment, and Mudharabah 100% Sharia-compliant Islamic banking. Instantly receive a virtual debit card with full 10-digit account generation.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <span>Includes 100 ETB Digital Welcome Bonus</span>
                </div>
              </div>
            </div>

            {/* Feature 4: Co-op Shield Autonomous Security */}
            <div className="group rounded-3xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-lg hover:shadow-xl transition-all flex flex-col">
              <div className="h-56 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80"
                  alt="Coop Shield Cybersecurity"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-6">
                  <span className="px-3 py-1 rounded-xl bg-cyan-500/90 text-white font-bold text-xs backdrop-blur-md">
                    Co-op Shield™ AI
                  </span>
                </div>
              </div>
              <div className="p-6 flex-1 space-y-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Continuous Zero-Trust Security Shield
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Autonomous device risk telemetry monitors hardware canvas hashes, IP velocity, and session authenticity. Adaptive risk scoring dynamically prompts step-up MFA only when high-risk anomalies or unauthorized devices are detected.
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-[#00d2ff]">
                  <span>Hardware Fingerprinting &bull; Double-Entry Ledger</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Step Self-Onboarding Architecture Flow */}
      <section className="py-16 px-6 bg-slate-100/70 dark:bg-[#0f172a]/40 border-y border-slate-200 dark:border-slate-800 relative z-10 transition-colors">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-[#1d75f2] dark:text-[#00d2ff]">
              End-to-End Outside Customer Journey
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Self-Onboarding Pipeline
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium">
              From remote national ID verification to instant fund transfers in 4 automated steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2.5 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-[#1d75f2] dark:text-[#00d2ff] font-black text-xs flex items-center justify-center">
                01
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Fayda eSignet Launch</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Applicant initiates session; gateway requests biometric civil token from NIDP.
              </p>
              <span className="inline-block text-[10px] font-mono text-[#1d75f2] dark:text-[#00d2ff] pt-1">
                GET /api/fayda/esignet/get-auth-url
              </span>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2.5 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-[#00d2ff] font-black text-xs flex items-center justify-center">
                02
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Civil Profile Clearance</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                National registry returns verified citizen name, DOB, phone, and portrait photo.
              </p>
              <span className="inline-block text-[10px] font-mono text-cyan-600 dark:text-[#00d2ff] pt-1">
                POST /api/fayda/esignet/callback
              </span>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2.5 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-black text-xs flex items-center justify-center">
                03
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Account Package</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Customer selects savings, youth, women empowerment, or Sharia-compliant product.
              </p>
              <span className="inline-block text-[10px] font-mono text-indigo-600 dark:text-indigo-400 pt-1">
                POST /api/customers/self-onboard
              </span>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-2.5 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-black text-xs flex items-center justify-center">
                04
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Instant Account &amp; Card</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Immediate 10-digit account generation with welcome credit and virtual debit card.
              </p>
              <span className="inline-block text-[10px] font-mono text-emerald-600 dark:text-emerald-400 pt-1">
                GET /api/accounts/customer
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 px-6 relative z-10 text-center">
        <div className="max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] text-white shadow-2xl space-y-6">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Ready to Open Your Bank Account Today?
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-lg mx-auto leading-relaxed">
            All you need is your 16-digit Fayda Access Number. Complete the self-onboarding process and begin transacting immediately.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/self-onboard"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white text-[#1d75f2] font-black text-sm shadow-md hover:bg-blue-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Get Started Now</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 px-6 bg-white dark:bg-[#0b0f19] border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 relative z-10 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] text-white font-bold flex items-center justify-center text-[10px]">
              CB
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-200">Cooperative Bank of Oromia</span>
            <span className="hidden sm:inline text-slate-400">&bull;</span>
            <span className="text-slate-500 dark:text-slate-400">Digital Self-Onboarding Platform</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <span>Privacy Policy</span>
            <span>&bull;</span>
            <span>Security Standards</span>
            <span>&bull;</span>
            <span>&copy; {new Date().getFullYear()} Coop Bank. All Rights Reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

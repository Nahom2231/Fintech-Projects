import React, { useState } from "react";
import { WaveText, WaveBars } from "../../components/common/WaveText";

export const SecurityShieldPage: React.FC = () => {
  const [emergencyLocked, setEmergencyLocked] = useState(false);
  const [devices, setDevices] = useState([
    {
      id: "DEV-MAC-8841",
      name: "Chrome 122 on Windows 11 (Current Session)",
      type: "Desktop Browser",
      ipAddress: "102.11.15.22 (Addis Ababa, ET)",
      lastActive: "Active right now",
      status: "TRUSTED",
      isCurrent: true,
    },
    {
      id: "DEV-IPHONE-2940",
      name: "Coop Mobile Banking on iPhone 15 Pro",
      type: "Mobile Handset",
      ipAddress: "196.188.2.45 (Ethio Telecom 4G)",
      lastActive: "Today at 10:14 AM",
      status: "TRUSTED",
      isCurrent: false,
    },
  ]);

  const [auditLogs, setAuditLogs] = useState([
    {
      id: "EVT-90412",
      action: "Device Authentication",
      detail: "Hardware fingerprint verified against registered keypair (Score: 0/100)",
      decision: "APPROVE",
      ip: "102.11.15.22",
      timestamp: "Just now",
    },
    {
      id: "EVT-90398",
      action: "Step-Up OTP Challenge",
      detail: "6-Digit SMS challenge verified for device registration",
      decision: "VERIFIED",
      ip: "102.11.15.22",
      timestamp: "12 minutes ago",
    },
    {
      id: "EVT-90310",
      action: "Double-Entry Ledger Transfer",
      detail: "Inter-account debit verified against cryptographic ledger balance",
      decision: "SETTLED",
      ip: "102.11.15.22",
      timestamp: "1 hour ago",
    },
    {
      id: "EVT-89941",
      action: "National ID eKYC Match",
      detail: "Biometric document matched against National Fayda Registry",
      decision: "MATCHED",
      ip: "102.11.15.22",
      timestamp: "Today at 08:30 AM",
    },
  ]);

  const handleRevokeDevice = (id: string) => {
    setDevices((prev) => prev.filter((d) => d.id !== id));
    setAuditLogs((prev) => [
      {
        id: "EVT-" + Math.floor(10000 + Math.random() * 90000),
        action: "Device Access Revoked",
        detail: `Hardware key ${id} revoked. Active session tokens invalidated.`,
        decision: "BLOCKED",
        ip: "102.11.15.22",
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  const toggleEmergencyLock = () => {
    const nextState = !emergencyLocked;
    setEmergencyLocked(nextState);
    setAuditLogs((prev) => [
      {
        id: "EVT-" + Math.floor(10000 + Math.random() * 90000),
        action: nextState ? "Emergency Account Freeze" : "Account Freeze Lifted",
        detail: nextState
          ? "All outgoing debit transfers and card transactions frozen by user."
          : "Ledger debit freeze deactivated. Normal transactions restored.",
        decision: nextState ? "FROZEN" : "RESTORED",
        ip: "102.11.15.22",
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <WaveText text="Coop Shield™ Security Center" />
              <WaveBars bars={3} className="ml-1" />
              <span className="text-sm text-blue-500 animate-sparkle">✦</span>
            </h1>
            <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Zero-Trust Radar
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Autonomous multi-vector fraud defense, device telemetry fingerprinting, and real-time ledger protection.
          </p>
        </div>

        {/* Emergency Lock Button */}
        <button
          onClick={toggleEmergencyLock}
          className={`px-5 py-2.5 rounded-2xl font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0 hover:scale-[1.02] active:scale-[0.98] ${
            emergencyLocked
              ? "bg-rose-600 hover:bg-rose-700 text-white animate-pulse"
              : "bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-slate-800 dark:to-indigo-900 hover:from-slate-800 text-white border border-slate-700"
          }`}
        >
          <span>{emergencyLocked ? "🔒" : "🛡️"}</span>
          <span>{emergencyLocked ? "Account Frozen (Click to Unlock)" : "Emergency Account Freeze"}</span>
        </button>
      </div>

      {emergencyLocked && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-900 rounded-3xl flex items-start gap-3.5 text-rose-900 dark:text-rose-200 animate-in fade-in duration-200 shadow-md">
          <span className="text-2xl">⚠️</span>
          <div>
            <h4 className="text-sm font-black">EMERGENCY SECURITY FREEZE ACTIVE</h4>
            <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5 leading-relaxed">
              All outward ledger transactions, transfers, and API requests from new devices are currently blocked to prevent fraud. You can lift this freeze anytime using the button above.
            </p>
          </div>
        </div>
      )}

      {/* Trust Index & Threat Radar Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Trust Index */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden card-hover-lift">
          <span className="absolute top-3 right-3 text-emerald-500 text-xs animate-sparkle">✦</span>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Security Trust Index
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">96%</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Excellent</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Fayda eKYC verified &bull; 0 anomalous login attempts in past 30 days.
          </p>
        </div>

        {/* Fraud Risk Score */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm card-hover-lift">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Active Session Risk
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400">0 / 100</span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Approved</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Verified device fingerprint &bull; Clean Ethio Telecom IP subnet.
          </p>
        </div>

        {/* Active Authorized Devices */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm card-hover-lift">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            Authorized Devices
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">{devices.length}</span>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Enrolled</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Device binding protected by cryptographic token handshakes.
          </p>
        </div>

        {/* Multi-Factor Status */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm card-hover-lift">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            MFA Step-Up Protection
          </span>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-blue-600 dark:text-blue-400">Active</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Unrecognized hardware automatically triggers 6-digit OTP challenge.
          </p>
        </div>
      </div>

      {/* Authorized Devices Management */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Authorized Device Registry
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Devices permitted to access accounts without high-risk fraud step-up triggers
            </p>
          </div>
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 font-mono">
            {devices.length} Enrolled
          </span>
        </div>

        <div className="space-y-3">
          {devices.map((device) => (
            <div
              key={device.id}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl shrink-0 shadow-xs">
                  {device.type.includes("Mobile") ? "📱" : "💻"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {device.name}
                    </span>
                    {device.isCurrent && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850">
                        CURRENT DEVICE
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span>Fingerprint: <strong className="font-mono text-slate-700 dark:text-slate-300">{device.id}</strong></span>
                    <span>&bull;</span>
                    <span>IP: {device.ipAddress}</span>
                    <span>&bull;</span>
                    <span>{device.lastActive}</span>
                  </div>
                </div>
              </div>

              {!device.isCurrent && (
                <button
                  onClick={() => handleRevokeDevice(device.id)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
                >
                  Revoke &amp; Lock
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Real-Time Security Audit Stream */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-md space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Live Security &amp; Fraud Audit Log
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Immutable ledger of authentication decisions, velocity scoring, and cryptographic verifications
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Autonomous Monitoring Active</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">Event ID</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-3">Telemetry Details</th>
                <th className="py-3 px-3">Client IP</th>
                <th className="py-3 px-3 text-center">Decision</th>
                <th className="py-3 px-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-3.5 px-3 font-mono font-bold text-slate-600 dark:text-slate-300">
                    {log.id}
                  </td>
                  <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                    {log.detail}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400">
                    {log.ip}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.decision === "APPROVE" || log.decision === "VERIFIED" || log.decision === "SETTLED" || log.decision === "MATCHED" || log.decision === "RESTORED"
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850"
                          : log.decision === "FROZEN" || log.decision === "BLOCKED"
                          ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                          : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-850"
                      }`}
                    >
                      {log.decision}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-500 dark:text-slate-400">
                    {log.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SecurityShieldPage;

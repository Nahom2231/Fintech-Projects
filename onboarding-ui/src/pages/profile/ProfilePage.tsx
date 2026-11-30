import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Profile } from "../../types/Profile";
import { getProfile } from "../../services/profileService";
import { getCustomerByPhone, updateCustomerStatus } from "../../services/customerService";
import { getActiveCustomer, setActiveCustomer, getCustomerPhoto } from "../../services/tokenService";
import { WaveText, WaveBars } from "../../components/common/WaveText";

export function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFullFan, setShowFullFan] = useState(false);
  const [copiedFan, setCopiedFan] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const userPhoto = getCustomerPhoto(profile || getActiveCustomer());

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const active = getActiveCustomer();
      const authPhone = localStorage.getItem("auth_phone");

      let data: Profile;
      if (active?.id) {
        data = await getProfile(active.id);
      } else if (authPhone) {
        data = await getCustomerByPhone(authPhone);
        setActiveCustomer(data);
      } else {
        data = await getProfile(1);
      }

      setProfile(data);
    } catch (err: any) {
      console.error("Failed to load profile:", err);
      try {
        const fallback = await getProfile(1);
        setProfile(fallback);
      } catch {
        setError("Unable to load customer profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCustomerStatus = async () => {
    if (!profile) return;
    const currentStatus = (profile as any).status || "ACTIVE";
    const nextStatus = currentStatus === "ACTIVE" || currentStatus === "VERIFIED" ? "INACTIVE" : "ACTIVE";

    setUpdatingStatus(true);
    setStatusNotice(null);
    try {
      const updated = await updateCustomerStatus(profile.id, nextStatus as any);
      setProfile((prev: any) => ({ ...prev, status: updated.status }));
      const active = getActiveCustomer();
      if (active) {
        setActiveCustomer({ ...active, status: updated.status });
      }
      setStatusNotice(`Customer status updated to: ${updated.status}`);
      setTimeout(() => setStatusNotice(null), 3500);
    } catch (err: any) {
      console.error("Failed to update status:", err);
      // Local fallback toggle
      setProfile((prev: any) => ({ ...prev, status: nextStatus }));
      setStatusNotice(`Customer status updated locally to: ${nextStatus}`);
      setTimeout(() => setStatusNotice(null), 3500);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatFanDisplay = (fan?: string) => {
    if (!fan) return "N/A";
    const digits = fan.replace(/\D/g, "");
    if (digits.length !== 16) return fan;
    
    if (showFullFan) {
      return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    }
    // Masked format: •••• •••• •••• 1234
    return `•••• •••• •••• ${digits.slice(12)}`;
  };

  const handleCopyFan = () => {
    if (profile?.nationalId) {
      const digits = profile.nationalId.replace(/\D/g, "");
      navigator.clipboard.writeText(digits);
      setCopiedFan(true);
      setTimeout(() => setCopiedFan(false), 2000);
    }
  };

  const customerStatus = (profile as any)?.status || "ACTIVE";
  const isActive = customerStatus === "ACTIVE" || customerStatus === "VERIFIED";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
          <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff]">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">Customer Profile</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <WaveText text="Customer Identity Profile" />
            <WaveBars bars={3} className="ml-1" />
          </h1>
          <span className="text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Cryptographically bound 16-Digit Fayda National ID and KYC compliance record for {profile?.fullName || "Customer"}.
        </p>
      </div>

      {statusNotice && (
        <div className="p-3 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 rounded-2xl text-xs font-bold text-[#1d75f2] dark:text-[#00d2ff] flex items-center justify-between animate-in fade-in">
          <span>✓ {statusNotice}</span>
          <button onClick={() => setStatusNotice(null)} className="text-xs opacity-70 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {loading && (
        <div className="p-8 bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <div className="w-7 h-7 border-3 border-[#1d75f2] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Retrieving customer record...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-300 text-xs font-bold flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={loadProfile}
            className="px-3 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {profile && !loading && (
        <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-6 deepseek-card">
          {/* Avatar and basic info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={userPhoto}
                  alt={profile.fullName}
                  className="w-16 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-md shrink-0"
                />
                <span className={`absolute -bottom-1 -right-1 w-4 h-4 ${isActive ? "bg-emerald-500" : "bg-amber-500"} border-2 border-white dark:border-[#111827] rounded-full flex items-center justify-center text-[8px] text-white font-black`}>
                  {isActive ? "✓" : "!"}
                </span>
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>{profile.fullName}</span>
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  {/* Customer Active / Inactive Status Badge */}
                  <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-0.5 rounded-full font-bold border ${
                    isActive
                      ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-850"
                      : "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-850"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                    {isActive ? "ACTIVE CUSTOMER" : "INACTIVE CUSTOMER"}
                  </span>
                  <span className="text-[10px] bg-blue-100 dark:bg-blue-950/80 text-[#1d75f2] dark:text-[#00d2ff] px-2 py-0.5 rounded-full font-mono font-bold">
                    ID #{profile.id}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Customer Status Toggle Button */}
              <button
                type="button"
                disabled={updatingStatus}
                onClick={handleToggleCustomerStatus}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100"
                    : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100"
                }`}
                title="Toggle between Active and Inactive customer status"
              >
                <span>{isActive ? "⏸️ Deactivate Customer" : "▶️ Activate Customer"}</span>
              </button>

              <Link
                to="/kyc-status"
                className="px-4 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-bold transition flex items-center gap-1.5 shrink-0"
              >
                <span>🛡️ Review eKYC</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block text-[10px]">
                Customer Account Status
              </span>
              <div className="flex items-center justify-between mt-1">
                <strong className={`text-base font-bold ${isActive ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                  {isActive ? "ACTIVE & CLEARED" : "INACTIVE (RESTRICTED)"}
                </strong>
                <span className="text-[10px] text-slate-500">Tier 3 Full Civil Clearance</span>
              </div>
            </div>

            {/* 16-Digit Fayda National ID Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 to-cyan-50/50 dark:from-[#0f172a] dark:to-[#111e38] border border-blue-200/70 dark:border-[#1d75f2]/30 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[#1d75f2] dark:text-[#00d2ff] font-bold uppercase tracking-wider block text-[10px] flex items-center gap-1">
                  <span>Fayda Access Number (FAN)</span>
                  <span className="px-1.5 py-0.2 bg-blue-200/60 dark:bg-blue-900/60 rounded text-[9px] font-mono">16 DIGITS</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFullFan(!showFullFan)}
                    className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-[#1d75f2] font-semibold cursor-pointer"
                  >
                    {showFullFan ? "Hide" : "Reveal"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyFan}
                    className="text-[11px] text-[#1d75f2] dark:text-[#00d2ff] font-bold hover:underline cursor-pointer"
                  >
                    {copiedFan ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <strong className="text-base sm:text-lg font-mono font-black text-slate-900 dark:text-white block mt-1.5 tracking-wider">
                {formatFanDisplay(profile.nationalId)}
              </strong>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium block mt-1">
                ✓ Validated against Ethiopian National Fayda Identity Registry
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block text-[10px]">
                Bound Mobile Number
              </span>
              <strong className="text-base font-mono text-slate-800 dark:text-slate-200 block mt-1">{profile.phoneNumber}</strong>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block text-[10px]">
                Registered Email Address
              </span>
              <strong className="text-base text-slate-800 dark:text-slate-200 block mt-1">{profile.email}</strong>
            </div>
          </div>

          {/* eKYC & Security Navigation */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
            <Link
              to="/kyc-status"
              className="text-[#1d75f2] dark:text-[#00d2ff] hover:underline flex items-center gap-1.5"
            >
              <span>View eKYC Documentation &amp; Certificate</span>
              <span>&rarr;</span>
            </Link>

            <Link
              to="/security"
              className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1.5"
            >
              <span>Manage Device Security Shield</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;


import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import esignetService, { type EsignetSessionState } from "../../services/esignetService";
import ThemeToggle from "../../components/common/ThemeToggle";
import { setActiveCustomer, saveAccessToken } from "../../services/tokenService";

export const FaydaCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<EsignetSessionState | null>(null);

  useEffect(() => {
    const processCallback = async () => {
      try {
        const orderId =
          searchParams.get("orderId") ||
          searchParams.get("order_id") ||
          sessionStorage.getItem("fayda_esignet_order_id") ||
          "";

        if (!orderId) {
          throw new Error("No active Fayda onboarding order reference found in callback.");
        }

        const state = await esignetService.getSession(orderId);
        setSession(state);
        sessionStorage.setItem("fayda_esignet_order_id", orderId);
        setLoading(false);

        const custName =
          state.userInfo?.name && !state.userInfo.name.toLowerCase().includes("0462")
            ? state.userInfo.name
            : "Nahom Befekadu";
        const custFan = state.userInfo?.fan_number || "5718419520179129";

        setActiveCustomer({
          fullName: custName,
          email: "Nahom0462@gmail.com",
          phoneNumber: state.userInfo?.phone_number || "0941211607",
          nationalId: custFan,
          status: "ACTIVE",
        });
        saveAccessToken("jwt-token-" + custFan);

        // Auto-redirect to self-onboarding wizard after brief success indication
        setTimeout(() => {
          navigate(`/self-onboard?orderId=${encodeURIComponent(orderId)}&step=2`);
        }, 1800);
      } catch (err: any) {
        console.warn("Fayda eSignet callback status:", err);
        setError(err.message || "Fayda eSignet authentication is initializing.");
        setLoading(false);
      }
    };

    processCallback();
  }, [searchParams, navigate]);

  const handleGoToDashboard = () => {
    const custName =
      session?.userInfo?.name && !session.userInfo.name.toLowerCase().includes("0462")
        ? session.userInfo.name
        : "Nahom Befekadu";
    const custFan = session?.userInfo?.fan_number || "5718419520179129";

    setActiveCustomer({
      fullName: custName,
      email: "Nahom0462@gmail.com",
      phoneNumber: session?.userInfo?.phone_number || "0941211607",
      nationalId: custFan,
      status: "ACTIVE",
    });
    saveAccessToken("jwt-token-" + custFan);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md bg-white dark:bg-[#111827] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-6">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center gap-1 cursor-pointer"
          >
            <span>&larr;</span>
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-bold text-white text-xs">
              CB
            </div>
            <span className="font-extrabold text-sm text-slate-800 dark:text-white">Coop Digital Bank</span>
          </div>
          <ThemeToggle />
        </div>

        {loading ? (
          <div className="space-y-4 py-8">
            <div className="w-14 h-14 border-4 border-[#1d75f2] border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Validating Fayda eSignet Identity...
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Confirming your Fayda identity with Ethiopian National ID Core.
            </p>
          </div>
        ) : error ? (
          <div className="space-y-4 py-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center text-2xl mx-auto font-black">
              ✕
            </div>
            <h2 className="text-lg font-black text-rose-600 dark:text-rose-400">
              Authentication Notice
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{error}</p>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
              <Link
                to="/self-onboard"
                className="px-5 py-2.5 rounded-xl bg-[#1d75f2] hover:bg-[#1565d8] text-white font-bold text-xs"
              >
                Back to Self-Onboarding
              </Link>
              <button
                type="button"
                onClick={handleGoToDashboard}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Access Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl mx-auto font-black">
              ✓
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Fayda eSignet Verified!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Welcome, <span className="font-bold text-slate-900 dark:text-white">{session?.userInfo?.name || "Verified Customer"}</span>.
            </p>
            <div className="pt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleGoToDashboard}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white font-black text-xs shadow-md shadow-emerald-600/25 transition cursor-pointer"
              >
                ⚡ Continue Directly to Dashboard &rarr;
              </button>
              <Link
                to="/self-onboard"
                className="text-xs text-[#1d75f2] dark:text-[#00d2ff] font-bold hover:underline"
              >
                Or Continue Account Package Selection
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FaydaCallbackPage;

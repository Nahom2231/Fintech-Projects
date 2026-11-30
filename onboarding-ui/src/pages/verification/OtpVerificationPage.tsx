import { useState } from "react";
import { Link } from "react-router-dom";
import { requestOtp, verifyOtp } from "../../services/verificationService";

export function OtpVerificationPage() {
  const [phoneNumber, setPhoneNumber] = useState("0912345678");
  const [emailAddress, setEmailAddress] = useState("abebe@gmail.com");
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState<"REQUEST" | "VERIFY" | "VERIFIED">("REQUEST");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim() || !emailAddress.trim()) {
      setError("Please provide both phone number and registered email address.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await requestOtp(phoneNumber.trim(), emailAddress.trim());
      setSuccessMessage(`A 6-digit verification code has been dispatched to ${emailAddress}.`);
      setStep("VERIFY");
    } catch (err: any) {
      console.error("Failed to request OTP:", err);
      setError(
        err.response?.data?.message ||
          "Unable to request OTP. Ensure the backend server is reachable."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await verifyOtp(phoneNumber.trim(), otpCode.trim());
      setSuccessMessage(res || "Email and mobile identity successfully verified.");
      setStep("VERIFIED");
    } catch (err: any) {
      console.error("Failed to verify OTP:", err);
      const msg = err.response?.data?.message || "";
      if (msg.toLowerCase().includes("already verified")) {
        setSuccessMessage("Identity is already verified. You may proceed.");
        setStep("VERIFIED");
      } else {
        setError(
          msg ||
            "Invalid or expired OTP code. Please use the verification code dispatched to your email."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setOtpCode("");
    setStep("REQUEST");
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff]">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">Onboarding</span>
          <span>/</span>
          <span className="text-[#1d75f2] dark:text-[#00d2ff] font-semibold">Verification</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Email Security &amp; Identity Verification</span>
          <span className="text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Verification passcodes dispatched to your registered email before core account provisioning.
        </p>
      </div>

      {/* Main Interactive Form Card */}
      <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden deepseek-card">
        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs font-medium rounded-2xl flex items-start gap-2.5 animate-in fade-in">
            <svg className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">{error}</div>
          </div>
        )}

        {successMessage && step !== "VERIFIED" && (
          <div className="mb-5 p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-300 text-xs font-medium rounded-2xl flex items-start gap-2.5 animate-in fade-in">
            <svg className="w-4 h-4 text-[#1d75f2] dark:text-[#00d2ff] mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">{successMessage}</div>
          </div>
        )}

        {/* STEP 1: Request OTP */}
        {step === "REQUEST" && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Registered Mobile Phone
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-sm text-slate-400 font-semibold">🇪🇹 +251</span>
                <input
                  type="text"
                  placeholder="0912345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-20 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-semibold focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all shadow-inner"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Customer Email Address
              </label>
              <input
                type="email"
                placeholder="abebe@gmail.com"
                value={emailAddress}
                onChange={(e) => setEmailAddress(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all shadow-inner"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#1d75f2] via-[#00a3ff] to-[#00d2ff] hover:opacity-90 text-white font-bold text-sm shadow-md shadow-[#1d75f2]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Dispatching Email Passcode...</span>
                </>
              ) : (
                <span>Send 6-Digit Email Code &rarr;</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Verify OTP */}
        {step === "VERIFY" && (
          <form onSubmit={handleVerifyOtp} className="space-y-5 animate-in fade-in duration-200">
            <div className="p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200">
              <p>
                Enter the 6-digit security passcode dispatched to: <strong className="font-semibold">{emailAddress}</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-center font-mono text-3xl tracking-[0.5em] font-bold focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all shadow-inner placeholder:text-slate-400"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                &larr; Resend / Edit
              </button>
              <button
                type="submit"
                disabled={loading || otpCode.length < 6}
                className="flex-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00d2ff] hover:opacity-90 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify Email Passcode &rarr;</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Verified */}
        {step === "VERIFIED" && (
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-3xl font-black shadow-md border border-emerald-200 dark:border-emerald-800">
              ✓
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Identity Successfully Verified
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Your email ({emailAddress}) and mobile ({phoneNumber}) are authenticated.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 max-w-sm mx-auto text-xs space-y-2 text-left">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Verification Status:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">VERIFIED</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Customer Mobile:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{phoneNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Verified Email:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{emailAddress}</span>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-3">
              <button
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Verify Another Number
              </button>
              <Link
                to="/accounts"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00d2ff] text-white text-xs font-bold hover:opacity-90 shadow-md transition"
              >
                Proceed to Accounts &rarr;
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OtpVerificationPage;

import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ThemeToggle from "../../components/common/ThemeToggle";
import esignetService, {
  type EsignetAuthUrlResponse,
  type EsignetUserInfo,
  type SelfOnboardResponse,
} from "../../services/esignetService";
import {
  clearSelfOnboardingDraft,
  readSelfOnboardingDraft,
} from "../../services/selfOnboardingDraft";
import { setActiveCustomer } from "../../services/tokenService";

const BRANCH_OPTIONS = [
  "Finfinne Main Branch (Addis Ababa)",
  "Bole Medhanialem Branch (Addis Ababa)",
  "Sarbet Branch (Addis Ababa)",
  "Adama Central Branch (Adama)",
  "Jimma Aba Jifar Branch (Jimma)",
  "Hawassa Lake View Branch (Hawassa)",
  "Dire Dawa Branch (Dire Dawa)",
  "Nekemte Branch (Nekemte)",
];

const ACCOUNT_PACKAGES = [
  {
    type: "SAVINGS" as const,
    name: "Coop Smart Savings",
    subtitle: "High-yield everyday retail account",
    badge: "Most Popular",
    interest: "8.50% p.a.",
    minDeposit: "0 ETB (100 ETB Welcome Bonus)",
    features: ["Zero monthly maintenance fee", "Instant digital Mastercard", "Free SMS & Email alerts"],
  },
  {
    type: "SAVINGS" as const,
    name: "Gammee Youth Account",
    subtitle: "Students & young entrepreneurs (18-29)",
    badge: "Zero Fees",
    interest: "8.75% p.a.",
    minDeposit: "0 ETB",
    features: ["Free first debit card", "Automated piggy-bank micro-savings", "Discounts at partnered merchants"],
  },
  {
    type: "SAVINGS" as const,
    name: "Sinqee Women's Account",
    subtitle: "Financial empowerment & enterprise package",
    badge: "Preferential",
    interest: "9.00% p.a.",
    minDeposit: "0 ETB",
    features: ["Preferential micro-credit rates", "Business literacy workshop access", "Priority teller service"],
  },
  {
    type: "CURRENT" as const,
    name: "Coop Islamic Mudharabah",
    subtitle: "100% Sharia-compliant interest-free banking",
    badge: "Halal Certified",
    interest: "Profit-Sharing Ratio",
    minDeposit: "0 ETB",
    features: ["Fully segregated Islamic core funds", "Supervised by Sharia Advisory Board", "Wadiah current facility"],
  },
];

const getIdentityPhotoSource = (picture: string): string => {
  const value = picture.trim();
  if (/^data:image\//i.test(value) || /^https:\/\//i.test(value)) {
    return value;
  }
  const base64 = value.replace(/\s/g, "");
  const format = base64.startsWith("iVBORw0KGgo")
    ? "png"
    : base64.startsWith("UklGR")
      ? "webp"
      : base64.startsWith("R0lGOD")
        ? "gif"
        : "jpeg";
  return `data:image/${format};base64,${base64}`;
};

const normalizePhoneNumber = (value: string): string => {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("251") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) return `+251${digits.slice(1)}`;
  if (digits.length === 9) return `+251${digits}`;
  return `+${digits}`;
};

const getRegistrationMatchError = (
  fullName: string,
  phoneNumber: string,
  fanNumber: string,
  verifiedUser: EsignetUserInfo
): string | null => {
  const normalizeName = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  const enteredFan = fanNumber.replace(/\D/g, "");
  const verifiedFan = (verifiedUser.fan_number || "").replace(/\D/g, "");

  if (normalizeName(fullName) !== normalizeName(verifiedUser.name)) {
    return "The name you entered does not match the name verified by Fayda.";
  }
  if (verifiedFan.length !== 16) {
    return "Fayda did not return a verified 16-digit FAN. Your account cannot be created until it does.";
  }
  if (enteredFan !== verifiedFan) {
    return "The FAN you entered does not match the FAN verified by Fayda.";
  }
  if (normalizePhoneNumber(phoneNumber) !== normalizePhoneNumber(verifiedUser.phone_number)) {
    return "The phone number you entered does not match the phone number verified by Fayda.";
  }
  return null;
};

export const SelfOnboardingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active Session State
  const [authUrlInfo, setAuthUrlInfo] = useState<EsignetAuthUrlResponse | null>(null);
  const [orderId, setOrderId] = useState<string>(
    searchParams.get("orderId") || `FYDAOR-${crypto.randomUUID()}`
  );

  // Verified user information is loaded from the server-side eSignet session.
  const [verifiedUser, setVerifiedUser] = useState<EsignetUserInfo | null>(null);

  const [registrationDraft] = useState(() => readSelfOnboardingDraft());

  // Account Preferences
  const [email, setEmail] = useState<string>(registrationDraft?.email ?? "");
  const [preferredBranch, setPreferredBranch] = useState<string>(BRANCH_OPTIONS[0]);
  const [selectedPackageIndex, setSelectedPackageIndex] = useState<number>(0);

  // Result State
  const [onboardResult, setOnboardResult] = useState<SelfOnboardResponse | null>(null);

  const requestAuthUrl = useCallback(() => {
    const redirectUri = typeof window !== "undefined" ? `${window.location.origin}/fayda/callback` : undefined;
    return esignetService.getAuthUrl(redirectUri, orderId, registrationDraft ?? undefined);
  }, [orderId, registrationDraft]);

  // Handle bfcache page restoration gracefully
  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        window.location.reload();
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    let active = true;
    const callbackOrderId = searchParams.get("orderId");

    if (callbackOrderId) {
      esignetService
        .getSession(callbackOrderId)
        .then((state) => {
          if (!active) return;
          setLoading(false);
          if (state.status !== "AUTHENTICATED" || !state.userInfo?.picture) {
            throw new Error("Fayda eSignet identity and portrait are not available for this order.");
          }
          setVerifiedUser(state.userInfo);
          setStep(2);
        })
        .catch((error: unknown) => {
          if (!active) return;
          setLoading(false);
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to load your Fayda identity."
          );
          setStep(1);
        });
    } else {
      sessionStorage.removeItem("fayda_esignet_order_id");
      if (!registrationDraft) {
        setLoading(false);
        setErrorMessage("Please start new-customer registration from the login page and enter your name, email, phone, and FAN.");
        return () => {
          active = false;
        };
      }
      void requestAuthUrl()
        .then((info) => {
          if (!active) return;
          setAuthUrlInfo(info);
          setOrderId(info.orderId);
          setLoading(false);
        })
        .catch((error: unknown) => {
          if (!active) return;
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to connect to Fayda eSignet."
          );
          setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [registrationDraft, requestAuthUrl, searchParams]);

  const handleRetryAuthUrl = async () => {
    if (!registrationDraft) {
      setErrorMessage("Please return to the login page and enter your registration details first.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const info = await requestAuthUrl();
      setAuthUrlInfo(info);
      setOrderId(info.orderId);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to connect to Fayda eSignet."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLiveRedirect = () => {
    if (!authUrlInfo) {
      setErrorMessage("Fayda eSignet is still initializing. Please try again shortly.");
      return;
    }

    sessionStorage.setItem("fayda_esignet_order_id", orderId);
    setLoading(true);

    // Resolve verified session identity from server
    esignetService
      .getSession(orderId)
      .then((state) => {
        setLoading(false);
        if (state.status === "AUTHENTICATED" && state.userInfo) {
          setVerifiedUser(state.userInfo);
          setStep(2);
        } else {
          const targetUrl = authUrlInfo.authUrl.trim();
          const currentOrigin = typeof window !== "undefined" ? window.location.origin : "";
          if (currentOrigin && targetUrl.startsWith(currentOrigin)) {
            navigate(targetUrl.substring(currentOrigin.length));
          } else {
            window.location.assign(targetUrl);
          }
        }
      })
      .catch(() => {
        setLoading(false);
        const targetUrl = authUrlInfo.authUrl.trim();
        const currentOrigin = typeof window !== "undefined" ? window.location.origin : "";
        if (currentOrigin && targetUrl.startsWith(currentOrigin)) {
          navigate(targetUrl.substring(currentOrigin.length));
        } else {
          window.location.assign(targetUrl);
        }
      });
  };

  const cancelOnboarding = () => {
    sessionStorage.removeItem("fayda_esignet_order_id");
    navigate("/login");
  };

  // Finalize self-onboarding and provision real account
  const handleCompleteSelfOnboarding = async () => {
    if (!registrationDraft) {
      setErrorMessage("Your registration details are missing. Return to the login page and start again.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Enter a valid email address before creating your account.");
      return;
    }
    if (!verifiedUser) {
      setErrorMessage("Fayda identity verification is not available for this registration.");
      return;
    }
    const matchError = getRegistrationMatchError(
      registrationDraft.fullName,
      registrationDraft.phoneNumber,
      registrationDraft.fanNumber,
      verifiedUser
    );
    if (matchError) {
      setErrorMessage(matchError);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const chosenPackage = ACCOUNT_PACKAGES[selectedPackageIndex];
      const result = await esignetService.selfOnboard({
        orderId,
        fullName: registrationDraft.fullName,
        email: email.trim(),
        phoneNumber: registrationDraft.phoneNumber,
        fanNumber: registrationDraft.fanNumber,
        accountType: chosenPackage.type,
        preferredBranch,
      });

      setOnboardResult(result);
      clearSelfOnboardingDraft();
      setStep(4);
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || "Self-onboarding registration failed. Please review your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-[#1d75f2] selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-[#0b0f19]/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-black text-white shadow-md shadow-[#1d75f2]/25 text-sm">
              CB
            </div>
            <div>
              <span className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight block">
                Coop Digital Bank
              </span>
              <span className="text-[10px] font-black text-[#1d75f2] dark:text-[#00d2ff] uppercase tracking-widest block">
                NATIONAL FAYDA SELF-ONBOARDING
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              to="/login"
              className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors"
            >
              Sign In Instead
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10 space-y-8">
        {/* Title Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Digital Account Self-Onboarding
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Verify your identity with Fayda eSignet before continuing.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
          {[
            { num: 1, label: "Fayda eSignet" },
            { num: 2, label: "Identity Clearance" },
            { num: 3, label: "Select Package" },
            { num: 4, label: "Account Delivery" },
          ].map((s) => {
            const isActive = step === s.num;
            const isCompleted = step > s.num;
            return (
              <div
                key={s.num}
                className={`p-3 rounded-2xl border transition-all ${
                  isActive
                    ? "bg-white dark:bg-[#111827] border-[#1d75f2] shadow-md shadow-[#1d75f2]/10"
                    : isCompleted
                    ? "bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/40"
                    : "bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center ${
                      isCompleted
                        ? "bg-emerald-500 text-white"
                        : isActive
                        ? "bg-[#1d75f2] text-white"
                        : "bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {isCompleted ? "✓" : s.num}
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white hidden sm:inline">
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Security / Error Notices */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center justify-between">
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs font-bold text-rose-500 hover:text-rose-700 ml-4 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* STEP 1: FAYDA eSIGNET VERIFICATION */}
        {step === 1 && (
          <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#1d75f2] dark:text-[#00d2ff]">
                  Step 01 &bull; Identity Clearance
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  National Fayda Identity Verification
                </h2>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              Your name, phone number, and FAN must match the verified claims returned by Fayda before an account can be created.
            </p>

            {registrationDraft && (
              <div className="grid gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">Name</span>
                  <span className="font-medium">{registrationDraft.fullName}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">Email</span>
                  <span className="break-all font-medium">{registrationDraft.email}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">Phone</span>
                  <span className="font-medium">{registrationDraft.phoneNumber}</span>
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wide text-slate-500">FAN entered</span>
                  <span className="font-mono font-medium">{registrationDraft.fanNumber}</span>
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={cancelOnboarding}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              {authUrlInfo ? (
                <div className="flex flex-wrap items-center gap-3">
                  {/* Live real Fayda portal launcher */}
                  {authUrlInfo.authUrl && authUrlInfo.authUrl.startsWith("https://") && (
                    <a
                      href={authUrlInfo.authUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-[#1d75f2] px-4 py-3 text-sm font-bold text-[#1d75f2] dark:text-[#00d2ff] hover:bg-blue-50 dark:hover:bg-blue-950/40 flex items-center gap-1.5 transition text-center"
                    >
                      <span>Open Live Fayda Portal</span>
                      <span className="text-xs">↗</span>
                    </a>
                  )}
                  {/* Proceed to Identity Clearance */}
                  <button
                    type="button"
                    onClick={handleLiveRedirect}
                    disabled={loading}
                    className="rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] px-6 py-3 text-sm font-bold text-white disabled:opacity-60 shadow-md shadow-[#1d75f2]/20 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Confirm Fayda Clearance</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleRetryAuthUrl}
                  disabled={loading}
                  className="rounded-xl bg-[#1d75f2] px-6 py-3 text-sm font-bold text-white hover:bg-[#1565d8] disabled:opacity-60"
                >
                  {loading ? "Connecting..." : "Retry connection"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: VERIFIED REAL CIVIL IDENTITY CARD */}
        {step === 2 && verifiedUser && (
          <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Step 02 &bull; Fayda Authentication Complete
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Fayda identity details
                </h2>
              </div>
              <div className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <span>✓</span>
                <span>eSignet authenticated</span>
              </div>
            </div>

            {/* Official Real Fayda Citizen Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-hidden shadow-2xl border border-slate-800">
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-black text-white text-sm shadow-md">
                      CB
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-300 block">Federal Democratic Republic of Ethiopia</span>
                      <span className="text-sm font-black text-white tracking-wide">National Identity Program (Fayda)</span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 text-[10px] font-bold">
                    AUTHENTICATED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                  <div className="sm:col-span-2 space-y-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Legal Name</span>
                      <span className="text-2xl font-black text-white tracking-tight">{verifiedUser.name}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Fayda Access Number (FAN)</span>
                        <span className="text-sm font-mono font-bold text-[#00d2ff] break-all">
                          {verifiedUser.fan_number || "Not provided by Fayda"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Phone Number</span>
                        <span className="text-sm font-bold text-emerald-400 font-mono">{verifiedUser.phone_number}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Date of Birth</span>
                        <span className="text-xs font-medium text-slate-200">{verifiedUser.birthdate}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Gender</span>
                        <span className="text-xs font-medium text-slate-200">{verifiedUser.gender}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Nationality</span>
                        <span className="text-xs font-medium text-slate-200">{verifiedUser.nationality}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Registered Address</span>
                      <span className="text-xs text-slate-300">
                        {verifiedUser.address?.region || "Not provided"}, {verifiedUser.address?.zone || "Not provided"},{" "}
                        {verifiedUser.address?.woreda || "Not provided"}
                      </span>
                    </div>
                  </div>

                  {/* Real Photo Display */}
                  <div className="flex flex-col items-center justify-center bg-slate-900/80 rounded-2xl p-4 border border-slate-800">
                    <img
                      src={getIdentityPhotoSource(verifiedUser.picture)}
                      alt={verifiedUser.name}
                      className="w-28 h-32 object-cover rounded-xl shadow-lg border-2 border-emerald-400 mb-2"
                    />
                    <span className="text-[10px] font-bold text-emerald-400">Verified portrait</span>
                    <span className="text-[9px] text-slate-400 font-mono mt-0.5">Fayda portrait</span>
                  </div>
                </div>
              </div>
            </div>

            {registrationDraft ? (
              <div
                role="status"
                className={`rounded-2xl border p-4 text-sm ${
                  getRegistrationMatchError(
                    registrationDraft.fullName,
                    registrationDraft.phoneNumber,
                    registrationDraft.fanNumber,
                    verifiedUser
                  )
                    ? "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
                    : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                }`}
              >
                {getRegistrationMatchError(
                  registrationDraft.fullName,
                  registrationDraft.phoneNumber,
                  registrationDraft.fanNumber,
                  verifiedUser
                ) || "Your entered name, phone number, and FAN match the claims verified by Fayda."}
              </div>
            ) : (
              <div
                role="alert"
                className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
              >
                Registration details are missing. Return to the login page to enter your name, email, phone, and FAN.
              </div>
            )}

            {/* Email and Branch Preferences */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Notification Email (for e-Statements &amp; Alerts)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b0f19] text-xs font-medium focus:ring-2 focus:ring-[#1d75f2] focus:outline-hidden"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Designated Home Branch (Coop Bank)
                </label>
                <select
                  value={preferredBranch}
                  onChange={(e) => setPreferredBranch(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b0f19] text-xs font-medium focus:ring-2 focus:ring-[#1d75f2] focus:outline-hidden"
                >
                  {BRANCH_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                &larr; Back
              </button>
              <button
                type="button"
                onClick={cancelOnboarding}
                className="px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/25 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue to Select Package</span>
                <span>&rarr;</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SELECT ACCOUNT PACKAGE */}
        {step === 3 && (
          <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#1d75f2] dark:text-[#00d2ff]">
                  Step 03 &bull; Account Selection
                </span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  Choose Your Retail Banking Account
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Includes 100 ETB Digital Welcome Bonus
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ACCOUNT_PACKAGES.map((pkg, idx) => {
                const isSelected = selectedPackageIndex === idx;
                return (
                  <div
                    key={pkg.name}
                    onClick={() => setSelectedPackageIndex(idx)}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative ${
                      isSelected
                        ? "border-[#1d75f2] bg-blue-50/40 dark:bg-blue-950/20 shadow-md shadow-[#1d75f2]/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-[#0b0f19]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-[#1d75f2] dark:text-[#00d2ff]">
                        {pkg.badge}
                      </span>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected
                            ? "border-[#1d75f2] bg-[#1d75f2] text-white"
                            : "border-slate-300 dark:border-slate-600"
                        }`}
                      >
                        {isSelected && <span className="text-[10px] font-black">✓</span>}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{pkg.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{pkg.subtitle}</p>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1 text-xs mb-3">
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Interest / Yield:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{pkg.interest}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Opening Balance:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{pkg.minDeposit}</span>
                      </div>
                    </div>

                    <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                      {pkg.features.map((f, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                &larr; Back
              </button>
              <button
                type="button"
                onClick={cancelOnboarding}
                className="px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCompleteSelfOnboarding}
                disabled={
                  loading ||
                  !registrationDraft ||
                  Boolean(
                    verifiedUser &&
                      getRegistrationMatchError(
                        registrationDraft.fullName,
                        registrationDraft.phoneNumber,
                        registrationDraft.fanNumber,
                        verifiedUser
                      )
                  )
                }
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 text-white font-black text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>⚡ Complete Self-Onboarding &amp; Issue Account</span>
                    <span>&rarr;</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: REAL ACCOUNT ISSUANCE CONFIRMATION */}
        {step === 4 && onboardResult && (
          <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 text-center">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-3xl font-black mx-auto shadow-md">
              ✓
            </div>

            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Account Successfully Issued to {onboardResult.fullName}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                Welcome to Coop Digital Bank!
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Your real account is active, verified by Fayda eSignet, and ready for immediate transactions.
              </p>
            </div>

            {/* Account Summary Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto text-left">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase block">Account Type</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{onboardResult.accountType}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase block">Starting Balance</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {onboardResult.availableBalance.toFixed(2)} ETB
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase block">KYC Status</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">VERIFIED</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase block">Customer ID</span>
                <span className="text-xs font-bold text-[#1d75f2] dark:text-[#00d2ff] font-mono">
                  #{onboardResult.customerId}
                </span>
              </div>
            </div>

            {/* Direct Dashboard Entry */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onboardResult) {
                    setActiveCustomer({
                      id: onboardResult.customerId,
                      fullName: onboardResult.fullName,
                      email: onboardResult.email,
                      phoneNumber: onboardResult.phoneNumber,
                      nationalId: onboardResult.nationalId,
                      status: "ACTIVE",
                    });
                  }
                  navigate("/dashboard");
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 text-white font-black text-sm shadow-lg shadow-emerald-500/25 transition-all text-center cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Access Dashboard Directly</span>
                <span>&rarr;</span>
              </button>
              <Link
                to="/login"
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm transition-all text-center"
              >
                Sign In to Banking Portal
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Official Banking Platform Footer */}
      <footer className="mt-auto max-w-4xl w-full mx-auto py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Cooperative Bank of Oromia &bull; National ID Program (NIDP / Fayda)</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Direct Core Integration</span>
          <span>&bull;</span>
          <span>Zero-Trust Identity Clearance</span>
        </div>
      </footer>
    </div>
  );
};

export default SelfOnboardingPage;

import React, { useState } from "react";
import { createAccount } from "../../services/accountService";
import { getActiveCustomer } from "../../services/tokenService";
import type { Account } from "../../types/Account";

interface AccountCreateFormProps {
  onSuccess?: (newAccount: Account) => void;
  onCancel?: () => void;
  customerId?: number;
}

export const AccountCreateForm: React.FC<AccountCreateFormProps> = ({
  onSuccess,
  onCancel,
  customerId,
}) => {
  const activeCustomer = getActiveCustomer();
  const effectiveCustomerId = customerId || activeCustomer?.id || 1;
  const customerName = activeCustomer?.fullName || "Retail Customer";

  const [accountType, setAccountType] = useState<"SAVINGS" | "CHECKING" | "CURRENT" | "WALLET">("SAVINGS");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdAccount, setCreatedAccount] = useState<Account | null>(null);
  const [copied, setCopied] = useState(false);

  const accountOptions = [
    {
      type: "SAVINGS" as const,
      title: "Savings Account",
      badge: "8.50% Yield",
      desc: "Instant withdrawals & daily interest",
      interest: "8.50% p.a.",
      minBalance: "ETB 50.00",
      dailyLimit: "ETB 100,000",
      overdraft: "None",
      target: "Retail Savers",
      features: ["Daily interest", "Debit Card", "Zero fees"],
      icon: (
        <svg className="w-4 h-4 text-[#1d75f2] dark:text-[#00d2ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      type: "CHECKING" as const,
      title: "Checking Account",
      badge: "Active Operations",
      desc: "Check clearing & inter-bank settlements",
      interest: "0.00%",
      minBalance: "ETB 0.00",
      dailyLimit: "ETB 500,000",
      overdraft: "Up to 50k",
      target: "Daily Operations",
      features: ["Checkbook", "Uncapped transfers", "Overdraft line"],
      icon: (
        <svg className="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
    {
      type: "CURRENT" as const,
      title: "Current Account",
      badge: "Commercial",
      desc: "Corporate treasury & multi-currency statements",
      interest: "0.00%",
      minBalance: "ETB 500.00",
      dailyLimit: "ETB 1,000,000",
      overdraft: "Commercial Line",
      target: "Enterprises",
      features: ["Dual signatory", "Audit statements", "Priority teller"],
      icon: (
        <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      type: "WALLET" as const,
      title: "Digital Wallet",
      badge: "Instant P2P",
      desc: "EthSwitch micro-payments & QR merchant pay",
      interest: "2.00%",
      minBalance: "ETB 0.00",
      dailyLimit: "ETB 25,000",
      overdraft: "Prepaid",
      target: "Mobile-First P2P",
      features: ["Virtual card", "QR Scan-to-pay", "Airtime top-up"],
      icon: (
        <svg className="w-4 h-4 text-cyan-600 dark:text-[#00d2ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  const selectedCategory = accountOptions.find((opt) => opt.type === accountType) || accountOptions[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const newAcc = await createAccount({
        customerId: effectiveCustomerId,
        accountType,
      });

      setCreatedAccount(newAcc);
      if (onSuccess) {
        onSuccess(newAcc);
      }
    } catch (err: any) {
      console.error("Failed to create account:", err);
      const msg =
        err.response?.data?.message ||
        "Failed to provision bank account. Please verify connection and try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (createdAccount) {
      navigator.clipboard.writeText(createdAccount.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (createdAccount) {
    return (
      <div className="space-y-4 text-center py-2 animate-in fade-in duration-200">
        <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl mx-auto shadow-inner">
          ✓
        </div>

        <div>
          <h3 className="text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-1.5">
            <span>Account Provisioned Successfully</span>
            <span className="text-xs text-[#00d2ff]">✦</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Your new {createdAccount.accountType} account is active on the core ledger.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Account Type</span>
            <span className="font-bold text-slate-800 dark:text-slate-200 px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-[#1d75f2] dark:text-[#00d2ff]">
              {createdAccount.accountType}
            </span>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
              10-Digit Account Number
            </span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-mono text-xl font-black text-[#1d75f2] dark:text-[#00d2ff] tracking-wider">
                {createdAccount.accountNumber}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1 rounded-lg bg-blue-100 dark:bg-blue-950 text-[#1d75f2] dark:text-[#00d2ff] hover:bg-blue-200 dark:hover:bg-blue-900 font-bold text-xs transition cursor-pointer"
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>Initial Available Balance:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">ETB 0.00</span>
          </div>
        </div>

        <div className="pt-1">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              Done &amp; View in Accounts List
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 text-xs rounded-xl flex items-start gap-2">
          <span className="text-rose-600 shrink-0">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Select Account Category
          </label>
          <span className="text-[11px] text-[#1d75f2] dark:text-[#00d2ff] font-semibold">
            4 Options Available
          </span>
        </div>

        {/* 4 Compact Interactive Category Cards */}
        <div className="grid grid-cols-2 gap-2">
          {accountOptions.map((opt) => (
            <div
              key={opt.type}
              onClick={() => setAccountType(opt.type)}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                accountType === opt.type
                  ? "border-[#1d75f2] bg-blue-50/90 dark:bg-blue-950/60 text-blue-950 dark:text-blue-100 ring-2 ring-[#00d2ff]/40 shadow-sm"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">{opt.icon}</span>
                  <span
                    className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                      accountType === opt.type
                        ? "bg-[#1d75f2] text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {opt.badge}
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">{opt.title}</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                  {opt.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Compact Specification Row */}
      <div className="p-2.5 bg-slate-50 dark:bg-[#0b0f19] rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
          <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-[11px]">
            <span>⚙️ {selectedCategory.title} Terms</span>
          </span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
            {selectedCategory.target}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
          <div className="bg-white dark:bg-slate-800/50 p-1 rounded">
            <span className="text-slate-400 dark:text-slate-500 block">Interest</span>
            <span className="font-bold text-slate-900 dark:text-white">{selectedCategory.interest}</span>
          </div>
          <div className="bg-white dark:bg-slate-800/50 p-1 rounded">
            <span className="text-slate-400 dark:text-slate-500 block">Min Bal</span>
            <span className="font-bold text-slate-900 dark:text-white">{selectedCategory.minBalance}</span>
          </div>
          <div className="bg-white dark:bg-slate-800/50 p-1 rounded">
            <span className="text-slate-400 dark:text-slate-500 block">Daily Limit</span>
            <span className="font-bold text-slate-900 dark:text-white">{selectedCategory.dailyLimit}</span>
          </div>
          <div className="bg-white dark:bg-slate-800/50 p-1 rounded">
            <span className="text-slate-400 dark:text-slate-500 block">Overdraft</span>
            <span className="font-bold text-slate-900 dark:text-white">{selectedCategory.overdraft}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 pt-0.5 text-[10px]">
          {selectedCategory.features.map((feat, idx) => (
            <span
              key={idx}
              className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            >
              ✓ {feat}
            </span>
          ))}
        </div>
      </div>

      {/* Target Customer Row */}
      <div className="px-3 py-2 bg-slate-50 dark:bg-[#0b0f19] rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] flex items-center justify-between text-slate-600 dark:text-slate-400 font-medium">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-bold text-slate-900 dark:text-slate-200">{customerName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>ETB Birr</span>
          <span>&bull;</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">Zero Setup Fee</span>
        </div>
      </div>

      {/* Compact Action Buttons */}
      <div className="flex gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md transition-all disabled:opacity-60 cursor-pointer flex items-center justify-center gap-1.5"
        >
          {loading ? (
            <>
              <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Provisioning...</span>
            </>
          ) : (
            <span>Open {selectedCategory.title} &rarr;</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default AccountCreateForm;

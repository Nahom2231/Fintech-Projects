import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { Account } from "../../types/Account";

interface AccountCardProps {
  account: Account;
  onTransferClick?: (accountNumber: string) => void;
  onCancel?: (accountNumber: string) => void;
  isCancelled?: boolean;
  onReactivate?: (accountNumber: string) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  onTransferClick,
  onCancel,
  isCancelled: propIsCancelled,
  onReactivate,
}) => {
  const [copied, setCopied] = useState(false);
  const [showConfirmCancel, setShowConfirmCancel] = useState(false);
  const [localCancelled, setLocalCancelled] = useState(false);

  const isCancelled = propIsCancelled || localCancelled || account.status === "CLOSED";

  const handleCopy = () => {
    navigator.clipboard.writeText(account.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmCancel = () => {
    setShowConfirmCancel(false);
    setLocalCancelled(true);
    onCancel?.(account.accountNumber);
  };

  const handleConfirmReactivate = () => {
    setLocalCancelled(false);
    onReactivate?.(account.accountNumber);
  };

  const getAccountBadge = (type: string) => {
    switch (type) {
      case "SAVINGS":
        return {
          label: "SA",
          color: "from-blue-600 to-indigo-600",
          cardGrad: "from-blue-600/10 via-indigo-600/5 to-transparent",
          border: "border-blue-500/20",
          badgeColor: "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
        };
      case "CHECKING":
        return {
          label: "CK",
          color: "from-indigo-600 to-purple-600",
          cardGrad: "from-indigo-600/10 via-purple-600/5 to-transparent",
          border: "border-indigo-500/20",
          badgeColor: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
        };
      case "CURRENT":
        return {
          label: "CU",
          color: "from-emerald-600 to-teal-600",
          cardGrad: "from-emerald-600/10 via-teal-600/5 to-transparent",
          border: "border-emerald-500/20",
          badgeColor: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
        };
      case "WALLET":
        return {
          label: "WL",
          color: "from-purple-600 to-pink-600",
          cardGrad: "from-purple-600/10 via-pink-600/5 to-transparent",
          border: "border-purple-500/20",
          badgeColor: "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800",
        };
      default:
        return {
          label: "BK",
          color: "from-slate-600 to-slate-800",
          cardGrad: "from-slate-600/10 to-transparent",
          border: "border-slate-500/20",
          badgeColor: "bg-slate-100 text-slate-700",
        };
    }
  };

  const badge = getAccountBadge(account.accountType);

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group card-hover-lift ${
        isCancelled
          ? "border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/10 opacity-85"
          : "border-slate-200/80 dark:border-slate-800 dark:hover:border-slate-700"
      }`}
    >
      {/* Confirmation Overlay for Cancel Action */}
      {showConfirmCancel && (
        <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xs p-5 rounded-3xl flex flex-col justify-center items-center text-center z-30 animate-in fade-in duration-150">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-lg mb-2">
            ⚠️
          </div>
          <h4 className="font-bold text-white text-sm mb-1">
            Cancel Account {account.accountNumber}?
          </h4>
          <p className="text-[11px] text-slate-300 mb-4 max-w-xs leading-snug">
            Are you sure you want to cancel this {account.accountType} deposit account? It will be marked as deactivated.
          </p>
          <div className="flex items-center gap-2 w-full max-w-xs">
            <button
              type="button"
              onClick={() => setShowConfirmCancel(false)}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 text-xs font-bold transition cursor-pointer"
            >
              Keep Active
            </button>
            <button
              type="button"
              onClick={handleConfirmCancel}
              className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-rose-600/30"
            >
              Yes, Cancel
            </button>
          </div>
        </div>
      )}

      {/* Soft gradient accent in corner */}
      <div
        className={`absolute top-0 right-0 w-36 h-36 bg-gradient-to-br ${badge.cardGrad} rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500`}
      />
      <span className="absolute top-3 right-3 text-xs text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity animate-sparkle">
        ✦
      </span>

      <div>
        {/* Top: Card Header */}
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${badge.color} text-white flex items-center justify-center font-black text-xs shadow-md shadow-blue-500/15`}
            >
              {badge.label}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">
                {account.accountType} Deposit
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Core Ledger # {account.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                isCancelled
                  ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900"
                  : account.status === "ACTIVE"
                  ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-850"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isCancelled ? "bg-rose-500" : "bg-emerald-500 animate-pulse"
                }`}
              />
              <span>{isCancelled ? "CANCELLED" : account.status}</span>
            </span>
          </div>
        </div>

        {/* Account Number Box (Simulated card number) */}
        <div className="bg-slate-50/90 dark:bg-slate-800/60 rounded-2xl p-3 flex items-center justify-between border border-slate-200/80 dark:border-slate-700/60 mb-4 transition-colors">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider block">
              10-Digit Account Number
            </span>
            <span className="font-mono font-black text-slate-800 dark:text-slate-100 text-sm tracking-wider">
              {account.accountNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-2.5 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="p-2.5 bg-slate-50/60 dark:bg-slate-850/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
              Available Balance
            </span>
            <strong
              className={`text-base font-black block font-mono mt-0.5 ${
                isCancelled
                  ? "text-slate-400 dark:text-slate-500 line-through"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              ETB{" "}
              {Number(account.availableBalance ?? 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
          <div className="p-2.5 bg-slate-50/60 dark:bg-slate-850/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
              Ledger Balance
            </span>
            <strong className="text-base font-black text-slate-700 dark:text-slate-300 block font-mono mt-0.5">
              ETB{" "}
              {Number(account.ledgerBalance ?? 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </strong>
          </div>
        </div>
      </div>

      {/* Action Links & Cancel Button */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold gap-2">
        {isCancelled ? (
          <div className="flex items-center justify-between w-full">
            <span className="text-rose-600 dark:text-rose-400 font-bold text-[11px] flex items-center gap-1">
              <span>✕</span>
              <span>Account Cancelled</span>
            </span>
            <button
              type="button"
              onClick={handleConfirmReactivate}
              className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 py-1.5 px-3 rounded-xl transition-colors cursor-pointer text-xs font-bold"
            >
              Reactivate Account
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1">
              {onTransferClick ? (
                <button
                  type="button"
                  onClick={() => onTransferClick(account.accountNumber)}
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 py-1.5 px-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Transfer</span>
                  <span>&rarr;</span>
                </button>
              ) : (
                <Link
                  to="/transfers"
                  className="text-blue-600 dark:text-blue-400 hover:text-blue-700 py-1.5 px-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1"
                >
                  <span>Transfer</span>
                  <span>&rarr;</span>
                </Link>
              )}
              <Link
                to={`/mini-statement`}
                className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white py-1.5 px-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Statement
              </Link>
            </div>

            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => setShowConfirmCancel(true)}
              title="Cancel and deactivate this account"
              className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 py-1.5 px-2.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1 cursor-pointer font-bold shrink-0"
            >
              <span>✕</span>
              <span>Cancel</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AccountCard;

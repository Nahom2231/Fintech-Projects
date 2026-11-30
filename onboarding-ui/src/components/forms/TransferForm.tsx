import React, { useState, useEffect } from "react";
import { transferMoney } from "../../services/transferService";
import { getAccounts } from "../../services/accountService";
import type { Account } from "../../types/Account";
import type { TransferResponse } from "../../types/TransferResponse";

interface TransferFormProps {
  onSuccess?: (response: TransferResponse) => void;
  defaultSourceAccount?: string;
  accounts?: Account[];
  initialSourceAccount?: string;
}

export const TransferForm: React.FC<TransferFormProps> = ({
  onSuccess,
  accounts: propAccounts,
  defaultSourceAccount,
  initialSourceAccount,
}) => {
  const [accounts, setAccounts] = useState<Account[]>(propAccounts || []);
  const [destinationAccount, setDestinationAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!propAccounts || propAccounts.length === 0) {
      getAccounts()
        .then((data) => {
          setAccounts(data);
        })
        .catch((err) => console.error("Could not fetch accounts:", err));
    } else {
      setAccounts(propAccounts);
    }
  }, [propAccounts]);

  // Automatically resolve active source account from props or customer's accounts
  const resolvedSourceAccount =
    initialSourceAccount ||
    defaultSourceAccount ||
    (accounts.length > 0 ? accounts[0].accountNumber : "");

  const selectedAcc = accounts.find((a) => a.accountNumber === resolvedSourceAccount) || accounts[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const sourceNumber = (selectedAcc?.accountNumber || resolvedSourceAccount || "").trim();
    const trimmedDest = destinationAccount.trim();
    const numAmount = Number(amount);

    if (!trimmedDest || !amount) {
      setFeedback({ type: "error", text: "Please enter destination account and transfer amount." });
      return;
    }

    if (!sourceNumber) {
      setFeedback({ type: "error", text: "No active deposit account found to debit funds from." });
      return;
    }

    if (!/^\d+$/.test(trimmedDest)) {
      setFeedback({ type: "error", text: "Destination account number must contain digits only." });
      return;
    }

    if (trimmedDest.length < 10 || trimmedDest.length > 14) {
      setFeedback({ type: "error", text: "Destination account number must be between 10 and 14 digits." });
      return;
    }

    if (sourceNumber === trimmedDest) {
      setFeedback({ type: "error", text: "Destination account must be different from the debited account." });
      return;
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      setFeedback({ type: "error", text: "Please enter a valid transfer amount greater than 0." });
      return;
    }

    setLoading(true);
    try {
      const response = await transferMoney({
        sourceAccount: sourceNumber,
        destinationAccount: trimmedDest,
        amount: numAmount,
      });

      setFeedback({
        type: "success",
        text: `Settlement confirmed! Ledger Ref: ${response.referenceNumber}`,
      });
      setDestinationAccount("");
      setAmount("");

      if (onSuccess) {
        onSuccess(response);
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "Transfer failed. Please verify account details and available balance.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setDestinationAccount("");
    setAmount("");
    setFeedback(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between transition-all ${
            feedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-850"
              : "bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-900"
          }`}
        >
          <div className="flex items-center gap-2">
            <span>{feedback.type === "success" ? "✓" : "⚠️"}</span>
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-bold ml-2 opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Debited Source Account Indicator (Auto-selected, no input field) */}
      <div className="p-3.5 bg-slate-50 dark:bg-[#0b0f19] rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div className="text-left">
            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] block">
              Debiting Primary Account
            </span>
            <span className="font-mono font-black text-slate-900 dark:text-white text-sm tracking-wide">
              {selectedAcc?.accountNumber || resolvedSourceAccount || "Active Primary Account"}
            </span>
          </div>
          {selectedAcc?.accountType && (
            <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-[#1d75f2] dark:text-[#00d2ff] font-bold text-[10px] uppercase border border-blue-200/60 dark:border-blue-900/60">
              {selectedAcc.accountType}
            </span>
          )}
        </div>

        {selectedAcc && (
          <div className="text-right">
            <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold block uppercase tracking-wider">
              Available Balance
            </span>
            <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-xs">
              ETB {Number(selectedAcc.availableBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}
      </div>

      {/* Destination Account (Only input field, accepts 10-14 digits) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Destination Account (Credit)
          </label>
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 font-bold">
            {destinationAccount.length}/14 digits
          </span>
        </div>
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Enter destination account number (10 to 14 digits)"
            value={destinationAccount}
            onChange={(e) => setDestinationAccount(e.target.value.replace(/\D/g, "").slice(0, 14))}
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono font-bold tracking-wider focus:bg-white dark:focus:bg-[#0b0f19] focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal"
          />
          {destinationAccount && (
            <button
              type="button"
              onClick={() => setDestinationAccount("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer font-bold"
            >
              Clear
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Enter 10 to 14 digits. Instant clearance across all Cooperative Bank branches &amp; EthSwitch participants.
        </p>
      </div>

      {/* Amount Input with Quick Preset Chips */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Transfer Amount (ETB)
          </label>
          <div className="flex items-center gap-1.5">
            {[100, 250, 500, 1000, 5000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmount(amt.toString())}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-950 hover:text-[#1d75f2] transition-colors cursor-pointer"
              >
                +{amt}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">
            ETB
          </span>
          <input
            type="number"
            step="0.01"
            min="1"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-[#111827] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-base font-bold font-mono focus:bg-white dark:focus:bg-[#0b0f19] focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Transfer Architecture / Fee Breakdown */}
      <div className="p-3.5 bg-slate-50 dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 font-medium">
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Routing Rail:</span>
          <span className="font-bold text-[#1d75f2] dark:text-[#00d2ff]">Coop Core Real-Time Gross Settlement (RTGS)</span>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Transfer Fee:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">ETB 0.00 (Zero Fee Promotion)</span>
        </div>
        <div className="flex justify-between text-slate-600 dark:text-slate-400">
          <span>Settlement Time:</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">&lt; 250 milliseconds (Instant)</span>
        </div>
      </div>

      {/* Action Buttons: Cancel and Execute */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          className="flex-1 py-3.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm transition-all cursor-pointer text-center"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="flex-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#1d75f2] via-[#00a3ff] to-[#1d75f2] hover:from-[#1565d8] text-white font-bold text-sm shadow-md shadow-[#1d75f2]/25 transition-all disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Executing Settlement...</span>
            </>
          ) : (
            <span>Execute Transfer &rarr;</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default TransferForm;

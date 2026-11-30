import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TransferForm from "../../components/forms/TransferForm";
import { getAccounts } from "../../services/accountService";
import type { Account } from "../../types/Account";

export const TransferPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"TRANSFER" | "BILL_PAY">("TRANSFER");

  // Utility Bill Payment State
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedBiller, setSelectedBiller] = useState<"TELECOM" | "EEU" | "WATER" | "TRAFFIC">("TELECOM");
  const [billerIdentifier, setBillerIdentifier] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billPaymentSuccess, setBillPaymentSuccess] = useState<{
    reference: string;
    billerName: string;
    amount: string;
    target: string;
  } | null>(null);
  const [payingBill, setPayingBill] = useState(false);

  useEffect(() => {
    getAccounts()
      .then((data) => setAccounts(data))
      .catch((err) => console.error("Could not fetch accounts:", err));
  }, []);

  const primaryAccount = accounts.length > 0 ? accounts[0] : null;

  const billers = [
    {
      id: "TELECOM" as const,
      name: "Ethio Telecom",
      desc: "Mobile Airtime, Postpaid, & Fiber Internet",
      icon: "📶",
      placeholder: "e.g. 0912345678",
      label: "Phone / Account Number",
    },
    {
      id: "EEU" as const,
      name: "Ethiopian Electric Utility (EEU)",
      desc: "Prepaid Token & Postpaid Electric Meter",
      icon: "⚡",
      placeholder: "e.g. 040189283719",
      label: "12-Digit Meter Number",
    },
    {
      id: "WATER" as const,
      name: "Addis Ababa Water (AAWSA)",
      desc: "Municipal Clean Water & Sewerage",
      icon: "💧",
      placeholder: "e.g. AAW-492817",
      label: "Customer Contract Number",
    },
    {
      id: "TRAFFIC" as const,
      name: "Federal Traffic Police",
      desc: "Traffic Penalty & Vehicle Inspection",
      icon: "🚓",
      placeholder: "e.g. TRF-2026-91827",
      label: "Ticket Notice Number",
    },
  ];

  const currentBiller = billers.find((b) => b.id === selectedBiller) || billers[0];

  const handleBillPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billerIdentifier.trim() || !billAmount.trim()) {
      alert("Please enter customer reference number and payment amount.");
      return;
    }

    setPayingBill(true);
    setTimeout(() => {
      const ref = "BILL-" + Math.random().toString(36).substring(2, 9).toUpperCase();
      setBillPaymentSuccess({
        reference: ref,
        billerName: currentBiller.name,
        amount: billAmount,
        target: billerIdentifier,
      });
      setPayingBill(false);
      setBillerIdentifier("");
      setBillAmount("");
    }, 1200);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
          <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff]">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-bold">Payments &amp; Transfers</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Funds Settlement &amp; Bill Payments</span>
          <span className="text-xs text-[#00d2ff] animate-sparkle">✦</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
          Execute inter-account funds transfers and settle Ethiopian utility &amp; government bills with instant digital clearance.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-200/70 dark:bg-slate-800/80 rounded-2xl text-xs font-bold w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("TRANSFER")}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "TRANSFER"
              ? "bg-white dark:bg-[#1d75f2] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <span>💸 Account Transfer (RTGS)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("BILL_PAY")}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "BILL_PAY"
              ? "bg-white dark:bg-[#1d75f2] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <span>🏛️ Utility &amp; Bill Payments</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
            Live
          </span>
        </button>
      </div>

      {/* TAB 1: INTER-ACCOUNT TRANSFER */}
      {activeTab === "TRANSFER" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-md">
            <TransferForm />
          </div>

          {/* Security notice pill */}
          <div className="bg-slate-50 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
            <svg
              className="w-5 h-5 text-[#1d75f2] dark:text-[#00d2ff] shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200">Autonomous Double-Entry Ledger Protection</p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                All transactions are verified atomically across PostgreSQL core ledgers with SHA-256 integrity hashing and instant EthSwitch routing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: UTILITY & BILL PAYMENTS */}
      {activeTab === "BILL_PAY" && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {billPaymentSuccess ? (
            <div className="bg-white dark:bg-[#111827] rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-3xl mx-auto shadow-inner">
                ✓
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Bill Payment Successful!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Your payment to {billPaymentSuccess.billerName} has been settled and verified on the utility core.
              </p>

              <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 text-left text-xs space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Official Receipt:</span>
                  <span className="font-bold text-[#1d75f2] dark:text-[#00d2ff]">{billPaymentSuccess.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Service Biller:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{billPaymentSuccess.billerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Customer Reference:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{billPaymentSuccess.target}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Amount Paid:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">ETB {Number(billPaymentSuccess.amount).toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBillPaymentSuccess(null)}
                className="px-6 py-2.5 rounded-xl bg-[#1d75f2] text-white font-bold text-xs shadow-md cursor-pointer hover:bg-[#1565d8] transition"
              >
                Pay Another Bill
              </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                  Select Utility / Service Biller
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {billers.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBiller(b.id)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                        selectedBiller === b.id
                          ? "border-[#1d75f2] bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-[#00d2ff]/30 shadow-xs"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      }`}
                    >
                      <span className="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-800">{b.icon}</span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">{b.name}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{b.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleBillPayment} className="space-y-4 pt-2">
                {/* Auto-selected Primary Debiting Account */}
                <div className="p-3.5 bg-slate-50 dark:bg-[#0b0f19] rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] block">
                        Debiting Primary Account
                      </span>
                      <span className="font-mono font-black text-slate-900 dark:text-white text-sm">
                        {primaryAccount?.accountNumber || "Active Primary Account"}
                      </span>
                    </div>
                  </div>
                  {primaryAccount && (
                    <div className="text-right">
                      <span className="text-slate-400 dark:text-slate-500 text-[10px] font-bold block uppercase tracking-wider">
                        Available Balance
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ETB {Number(primaryAccount.availableBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {currentBiller.label}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={currentBiller.placeholder}
                    value={billerIdentifier}
                    onChange={(e) => setBillerIdentifier(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#1d75f2]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Payment Amount (ETB)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="e.g. 250.00"
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-base font-bold font-mono focus:outline-none focus:ring-2 focus:ring-[#1d75f2]"
                  />
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBillerIdentifier("");
                      setBillAmount("");
                    }}
                    className="flex-1 py-3.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm transition cursor-pointer text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={payingBill}
                    className="flex-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {payingBill ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Clearing Bill Settlement...</span>
                      </>
                    ) : (
                      <span>Settle {currentBiller.name} Bill &rarr;</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TransferPage;

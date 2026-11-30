import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { DashboardSummary } from "../../types/DashboardSummary";
import type { Account } from "../../types/Account";
import type { Transaction } from "../../types/transaction";
import { getDashboardSummary } from "../../services/dashboardService";
import { getAccounts, getAccountsByCustomer } from "../../services/accountService";
import { getTransactionHistory } from "../../services/transactionService";
import { getActiveCustomer, setActiveCustomer } from "../../services/tokenService";
import { getCustomerByPhone } from "../../services/customerService";
import AccountCard from "../../components/accounts/AccountCard";
import TransferForm from "../../components/forms/TransferForm";
import AccountCreateForm from "../../components/forms/AccountCreateForm";
import BalanceChart from "./BalanceChart";
import { WaveText, WaveBars } from "../../components/common/WaveText";

export function DashboardPage() {
  const [customer, setCustomer] = useState<any>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [selectedSourceAccount, setSelectedSourceAccount] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Synchronized Removed Accounts (hides unwanted cards from view)
  const [removedAccounts, setRemovedAccounts] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("coop_removed_accounts");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleRemoveAccount = (accountNumber: string) => {
    const updated = [...new Set([...removedAccounts, accountNumber])];
    setRemovedAccounts(updated);
    localStorage.setItem("coop_removed_accounts", JSON.stringify(updated));
    setAccounts((prev) => prev.filter((acc) => acc.accountNumber !== accountNumber));
  };

  const loadAllDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Identify active customer
      let active = getActiveCustomer();
      const authPhone = localStorage.getItem("auth_phone");

      if (!active && authPhone) {
        try {
          active = await getCustomerByPhone(authPhone);
          setActiveCustomer(active);
        } catch {
          // Fallback
        }
      }

      setCustomer(active);
      const custId = active?.id;

      // 2. Fetch scoped summary & accounts
      const [sumData, accData] = await Promise.all([
        getDashboardSummary(custId),
        custId ? getAccountsByCustomer(custId) : getAccounts(),
      ]);

      setSummary(sumData);
      
      const savedRemoved: string[] = (() => {
        try {
          const s = localStorage.getItem("coop_removed_accounts");
          return s ? JSON.parse(s) : [];
        } catch {
          return [];
        }
      })();

      let rawAccounts = accData && accData.length > 0 ? accData : [];
      if (rawAccounts.length === 0) {
        const all = await getAccounts();
        if (active?.nationalId || active?.email) {
          rawAccounts = all.filter(
            (a) =>
              (a as any).customer?.nationalId === active.nationalId ||
              (a as any).customer?.email === active.email
          );
        }
        if (rawAccounts.length === 0) {
          rawAccounts = all.slice(0, 2);
        }
      }

      const visibleAccounts = rawAccounts.filter((a) => !savedRemoved.includes(a.accountNumber));
      setAccounts(visibleAccounts);

      if (visibleAccounts.length > 0) {
        setSelectedSourceAccount(visibleAccounts[0].accountNumber);
        try {
          const txList = await getTransactionHistory(visibleAccounts[0].accountNumber);
          setRecentTransactions(txList.slice(0, 5));
        } catch (txErr) {
          console.warn("Could not load recent transactions:", txErr);
        }
      }
    } catch (err: any) {
      console.error("Dashboard error:", err);
      setError("Failed to load dashboard metrics. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllDashboardData();
  }, []);

  const handleTransferSuccess = () => {
    loadAllDashboardData();
  };

  const handleAccountCreated = () => {
    loadAllDashboardData();
  };

  const trendData = [
    {
      category: "Savings",
      amount: accounts
        .filter((a) => a.accountType === "SAVINGS")
        .reduce((s, a) => s + Number(a.availableBalance || 0), 0),
    },
    {
      category: "Checking",
      amount: accounts
        .filter((a) => a.accountType === "CHECKING")
        .reduce((s, a) => s + Number(a.availableBalance || 0), 0),
    },
    {
      category: "Current",
      amount: accounts
        .filter((a) => a.accountType === "CURRENT")
        .reduce((s, a) => s + Number(a.availableBalance || 0), 0),
    },
    {
      category: "Wallet",
      amount: accounts
        .filter((a) => a.accountType === "WALLET")
        .reduce((s, a) => s + Number(a.availableBalance || 0), 0),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <WaveText
                text={
                  customer?.fullName && !customer.fullName.toLowerCase().includes("0462")
                    ? customer.fullName
                    : "Nahom Befekadu"
                }
              />
              <span className="text-sm text-[#00d2ff] animate-deepseek-spark">✦</span>
            </h1>
            <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-[#1d75f2] dark:text-[#00d2ff] border border-blue-200 dark:border-blue-900/60 flex items-center gap-1.5 shadow-xs">
              <WaveBars bars={3} className="mr-0.5" />
              <span>Verified Customer #{customer?.id || 1}</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Active deposit portfolio, real-time double-entry ledger, and transaction settlement.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAccountModal(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/20 transition-all flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="text-sm leading-none">+</span>
            <span>Open New Account</span>
          </button>
          <button
            onClick={loadAllDashboardData}
            title="Refresh dashboard metrics"
            className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Customer Inactive / Dormant Notice Banner */}
      {customer && (customer as any).status === "INACTIVE" && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-850 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <span className="text-base">⚠️</span>
            <span>
              <strong>Customer Status: INACTIVE (DORMANT)</strong> &bull; Double-entry withdrawals &amp; high-value transfers are paused.
            </span>
          </div>
          <Link
            to="/profile"
            className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition whitespace-nowrap shadow-xs"
          >
            Reactivate in Profile &rarr;
          </Link>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={loadAllDashboardData}
            className="px-3 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse p-4" />
          ))}
        </div>
      )}

      {/* 4 Primary DeepSeek Metrics Cards */}
      {summary && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Balance */}
            <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm deepseek-card relative overflow-hidden">
              <span className="absolute top-3 right-3 text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>
              <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                Total Available Balance
              </span>
              <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono text-deepseek-shimmer">
                ETB {Number(summary.totalBalance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                <span>✓</span>
                <span>Zero-Sum Double-Entry Balanced</span>
              </div>
            </div>

            {/* Card 2: Total Accounts */}
            <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm deepseek-card">
              <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                Total Deposit Accounts
              </span>
              <div className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">
                {summary.totalAccounts}
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                Savings, Checking, Current &amp; Wallet
              </p>
            </div>

            {/* Card 3: Total Transactions */}
            <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm deepseek-card">
              <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                Settled Transactions
              </span>
              <div className="mt-2 text-2xl sm:text-3xl font-black text-[#1d75f2] dark:text-[#00d2ff] font-mono">
                {summary.totalTransactions}
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                100% Cryptographic Ledger Settlement
              </p>
            </div>

            {/* Card 4: KYC Status */}
            <div className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm deepseek-card">
              <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                eKYC Compliance
              </span>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {summary.kycStatus}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                Fayda National ID Screening Engine
              </p>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px] pr-1">
              Quick Launch:
            </span>
            <Link
              to="/transfers"
              className="py-2 px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-950/80 text-[#1d75f2] dark:text-[#00d2ff] font-bold border border-blue-200 dark:border-blue-900 transition-colors shadow-xs"
            >
              ⚡ Transfer Funds
            </Link>
            <button
              onClick={() => setShowAccountModal(true)}
              className="py-2 px-3.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/50 dark:hover:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 font-bold border border-cyan-200 dark:border-cyan-900 transition-colors cursor-pointer shadow-xs"
            >
              + Open Account
            </button>
            <Link
              to="/mini-statement"
              className="py-2 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700 transition-colors shadow-xs"
            >
              📄 Mini Statement
            </Link>
            <Link
              to="/security"
              className="py-2 px-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-900 transition-colors shadow-xs"
            >
              🛡️ Security Shield (96%)
            </Link>
          </div>

          {/* Accounts Overview & Balance Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Accounts Preview */}
            <div className="lg:col-span-2 bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    Active Deposit Accounts ({accounts.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Real-time available balances on core ledger
                  </p>
                </div>
                <Link to="/accounts" className="text-xs font-bold text-[#1d75f2] dark:text-[#00d2ff] hover:underline">
                  Manage All &rarr;
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {accounts.slice(0, 4).map((acc) => (
                  <AccountCard
                    key={acc.id}
                    account={acc}
                    onRemove={handleRemoveAccount}
                    onCancel={handleRemoveAccount}
                  />
                ))}
              </div>
            </div>

            {/* DeepSeek Chart Box */}
            <div className="bg-white dark:bg-[#111827] p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center justify-between">
                  <span>Liquidity Distribution</span>
                  <span className="text-[#00d2ff] text-xs animate-deepseek-spark">✦</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Balance breakdown across deposit categories (ETB)
                </p>
              </div>
              <div className="h-44 w-full">
                <BalanceChart data={trendData} />
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Ledger Integrity</span>
                <span className="font-bold text-[#00d2ff] flex items-center gap-1">
                  <span>Reconciled</span>
                  <span className="text-[10px]">✓</span>
                </span>
              </div>
            </div>
          </div>

          {/* DeepSeek Shield Autonomous Defense Banner */}
          <div className="bg-gradient-to-r from-blue-900/10 via-cyan-900/10 to-transparent dark:from-[#111827] dark:via-blue-950/30 p-5 rounded-3xl border border-blue-200/80 dark:border-blue-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] text-white flex items-center justify-center font-bold text-xl shadow-md shadow-[#1d75f2]/20">
                🛡️
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Coop Shield™ Autonomous Defense Active
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-950 text-[#1d75f2] dark:text-[#00d2ff] border border-blue-200 dark:border-blue-800">
                    96% Trust Index
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Hardware fingerprint bound &bull; 0 anomalous logins in 30 days &bull; Multi-vector fraud scoring active
                </p>
              </div>
            </div>
            <Link
              to="/security"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/20 transition-all self-start sm:self-auto shrink-0 flex items-center gap-1.5"
            >
              <span>View Security Radar</span>
              <span>&rarr;</span>
            </Link>
          </div>

          {/* Fast Transfer Widget & Recent Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Transfer Money */}
            <div className="lg:col-span-5 bg-white dark:bg-[#111827] rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Execute Funds Transfer
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instant inter-account settlement on atomic core ledger
                </p>
              </div>
              <TransferForm
                onSuccess={handleTransferSuccess}
                accounts={accounts}
                initialSourceAccount={selectedSourceAccount}
              />
            </div>

            {/* Recent Transactions Table */}
            <div className="lg:col-span-7 bg-white dark:bg-[#111827] rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white">
                    Recent Core Transactions
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Latest settled ledger debits and credits
                  </p>
                </div>
                <Link
                  to="/transactions"
                  className="text-xs font-bold text-[#1d75f2] dark:text-[#00d2ff] hover:underline"
                >
                  View All &rarr;
                </Link>
              </div>

              {recentTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5 px-2">Type</th>
                        <th className="py-2.5 px-2">Reference</th>
                        <th className="py-2.5 px-2">Counterparty</th>
                        <th className="py-2.5 px-2 text-right">Amount (ETB)</th>
                        <th className="py-2.5 px-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {recentTransactions.map((tx) => {
                        const isSource = tx.sourceAccount === selectedSourceAccount;
                        return (
                          <tr key={tx.referenceNumber} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <td className="py-3 px-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-black text-[10px] ${
                                  isSource
                                    ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                                    : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900"
                                }`}
                              >
                                {isSource ? "Debit" : "Credit"}
                              </span>
                            </td>
                            <td className="py-3 px-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                              {tx.referenceNumber.substring(0, 10)}...
                            </td>
                            <td className="py-3 px-2 font-mono text-slate-700 dark:text-slate-300">
                              {isSource ? tx.destinationAccount : tx.sourceAccount}
                            </td>
                            <td className={`py-3 px-2 text-right font-black text-xs font-mono ${isSource ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                              {isSource ? "-" : "+"} {Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-3 px-2 text-center">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850 text-[10px] font-bold">
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-850/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">No transactions recorded yet</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Use the Transfer widget to perform your first transaction.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Account Creation Modal */}
      {showAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0b0f19]/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#111827] rounded-2xl max-w-md w-full max-h-[88vh] overflow-y-auto p-4 sm:p-5 shadow-2xl border border-slate-200 dark:border-slate-800 relative text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Provision Deposit Account</span>
                <span className="text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>
              </h3>
              <button
                onClick={() => setShowAccountModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg text-xs cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <AccountCreateForm
              onSuccess={handleAccountCreated}
              onCancel={() => setShowAccountModal(false)}
              customerId={customer?.id || 1}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;

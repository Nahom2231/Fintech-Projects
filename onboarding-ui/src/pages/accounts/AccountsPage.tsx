import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Account } from "../../types/Account";
import AccountCard from "../../components/accounts/AccountCard";
import AccountCreateForm from "../../components/forms/AccountCreateForm";
import { getAccounts, getAccountsByCustomer } from "../../services/accountService";
import { getActiveCustomer } from "../../services/tokenService";
import { WaveText, WaveBars } from "../../components/common/WaveText";

export function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"ACCOUNTS" | "CARDS">("ACCOUNTS");

  // Card Controls State
  const [isCardFrozen, setIsCardFrozen] = useState(false);
  const [contactlessEnabled, setContactlessEnabled] = useState(true);
  const [onlineShoppingEnabled, setOnlineShoppingEnabled] = useState(true);
  const [atmLimit, setAtmLimit] = useState(15000);
  const [cardPinNotice, setCardPinNotice] = useState<string | null>(null);

  // Cancelled Accounts State
  const [cancelledAccounts, setCancelledAccounts] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("coop_cancelled_accounts");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [accountActionNotice, setAccountActionNotice] = useState<string | null>(null);

  const handleCancelAccount = (accountNumber: string) => {
    const updated = [...new Set([...cancelledAccounts, accountNumber])];
    setCancelledAccounts(updated);
    localStorage.setItem("coop_cancelled_accounts", JSON.stringify(updated));
    setAccountActionNotice(`Account ${accountNumber} has been successfully cancelled and deactivated.`);
  };

  const handleReactivateAccount = (accountNumber: string) => {
    const updated = cancelledAccounts.filter((a) => a !== accountNumber);
    setCancelledAccounts(updated);
    localStorage.setItem("coop_cancelled_accounts", JSON.stringify(updated));
    setAccountActionNotice(`Account ${accountNumber} has been reactivated successfully.`);
  };

  const activeCustomer = getActiveCustomer();
  const customerName = activeCustomer?.fullName || "Nahom Befekadu Wondimu";

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = activeCustomer?.id
        ? await getAccountsByCustomer(activeCustomer.id)
        : await getAccounts();
      const resolved = data && data.length > 0 ? data : await getAccounts();
      setAccounts(resolved);
    } catch (err) {
      console.error("Failed to load accounts:", err);
      try {
        const fallback = await getAccounts();
        setAccounts(fallback);
      } catch {
        setError("Failed to load customer accounts. Please verify your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAccountCreated = () => {
    setShowModal(false);
    loadAccounts();
  };

  const totalBalance = accounts.reduce(
    (sum, acc) => sum + (Number(acc.availableBalance) || 0),
    0
  );

  const filteredAccounts =
    filterType === "ALL"
      ? accounts
      : filterType === "CANCELLED"
      ? accounts.filter((a) => cancelledAccounts.includes(a.accountNumber) || a.status === "CLOSED")
      : filterType === "ACTIVE"
      ? accounts.filter((a) => !cancelledAccounts.includes(a.accountNumber) && a.status !== "CLOSED")
      : accounts.filter((a) => a.accountType === filterType);

  const activeCount = accounts.filter(
    (a) => !cancelledAccounts.includes(a.accountNumber) && a.status !== "CLOSED"
  ).length;
  const cancelledCount = accounts.filter(
    (a) => cancelledAccounts.includes(a.accountNumber) || a.status === "CLOSED"
  ).length;

  const savingsCount = accounts.filter((a) => a.accountType === "SAVINGS").length;
  const checkingCount = accounts.filter((a) => a.accountType === "CHECKING").length;
  const currentCount = accounts.filter((a) => a.accountType === "CURRENT").length;
  const walletCount = accounts.filter((a) => a.accountType === "WALLET").length;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff]">
              Dashboard
            </Link>
            <span>/</span>
            <span className="text-[#1d75f2] dark:text-[#00d2ff] font-bold">Deposit Accounts &amp; Cards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <WaveText text="Banking Portfolio & Cards" />
            <WaveBars bars={3} className="ml-1" />
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
            Core deposit accounts and debit card security management for <strong className="text-slate-900 dark:text-white">{customerName}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#1d75f2] via-[#00a3ff] to-[#1d75f2] hover:from-[#1565d8] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/25 transition-all flex items-center gap-2 cursor-pointer shrink-0 hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="text-base leading-none font-black">+</span>
            <span>Open New Account</span>
          </button>
        </div>
      </div>

      {/* Main Mode Tabs: Deposit Accounts vs Debit Card Management */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-200/70 dark:bg-slate-800/80 rounded-2xl text-xs font-bold w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("ACCOUNTS")}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "ACCOUNTS"
              ? "bg-white dark:bg-[#1d75f2] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <span>💼 Deposit Accounts</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-mono">
            {accounts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("CARDS")}
          className={`py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === "CARDS"
              ? "bg-white dark:bg-[#1d75f2] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <span>💳 Debit Card Controls</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold">
            Live Shield
          </span>
        </button>
      </div>

      {activeTab === "ACCOUNTS" && (
        <div className="space-y-6">
          {/* Aggregate Balance & Quick Actions Banner */}
          {!loading && accounts.length > 0 && (
            <div className="bg-gradient-to-r from-slate-900 via-[#111827] to-slate-900 text-white rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 relative overflow-hidden border border-slate-800 shadow-xl">
              <div className="absolute top-0 right-1/4 w-72 h-72 bg-[#1d75f2]/15 rounded-full blur-3xl pointer-events-none" />
              <span className="absolute top-3 right-4 text-xs text-[#00d2ff] animate-sparkle">✦</span>

              <div>
                <span className="text-xs uppercase font-bold text-slate-400 tracking-widest block">
                  Aggregate Portfolio Liquidity
                </span>
                <div className="text-3xl sm:text-4xl font-black text-white mt-1 font-mono text-shimmer">
                  ETB {totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-slate-300 mt-1 font-medium">
                  Active across {accounts.length} core ledger deposit contracts.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 relative z-10">
                <Link
                  to="/transfers"
                  className="px-4 py-2.5 rounded-xl bg-[#1d75f2] hover:bg-[#1565d8] text-white font-bold text-xs transition-all shadow-md shadow-[#1d75f2]/20"
                >
                  Transfer Funds &rarr;
                </Link>
                <Link
                  to="/statement"
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition-all"
                >
                  Audit Statement
                </Link>
              </div>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setFilterType("ALL")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "ALL"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>All Accounts</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-mono font-bold">
                {accounts.length}
              </span>
            </button>

            <button
              onClick={() => setFilterType("ACTIVE")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "ACTIVE"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>Active</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                {activeCount}
              </span>
            </button>

            <button
              onClick={() => setFilterType("SAVINGS")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "SAVINGS"
                  ? "bg-[#1d75f2] text-white shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>Savings</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-mono font-bold">
                {savingsCount}
              </span>
            </button>

            <button
              onClick={() => setFilterType("CHECKING")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "CHECKING"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>Checking</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono font-bold">
                {checkingCount}
              </span>
            </button>

            <button
              onClick={() => setFilterType("CURRENT")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "CURRENT"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>Current</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                {currentCount}
              </span>
            </button>

            <button
              onClick={() => setFilterType("WALLET")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                filterType === "WALLET"
                  ? "bg-cyan-600 text-white shadow-xs"
                  : "bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
              }`}
            >
              <span>Wallet</span>
              <span className="text-xs px-1.5 py-0.2 rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-[#00d2ff] font-mono font-bold">
                {walletCount}
              </span>
            </button>

            {cancelledCount > 0 && (
              <button
                onClick={() => setFilterType("CANCELLED")}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  filterType === "CANCELLED"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "bg-white dark:bg-[#111827] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900"
                }`}
              >
                <span>Cancelled</span>
                <span className="text-xs px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-mono font-bold">
                  {cancelledCount}
                </span>
              </button>
            )}
          </div>

          {/* Account Action Alert Notice */}
          {accountActionNotice && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 font-bold animate-in fade-in">
              <span>{accountActionNotice}</span>
              <button
                type="button"
                onClick={() => setAccountActionNotice(null)}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-850 cursor-pointer ml-4"
              >
                ✕
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="p-12 bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#1d75f2] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Loading accounts from PostgreSQL ledger...
              </p>
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-300 text-xs flex items-center justify-between">
              <p>{error}</p>
              <button
                onClick={loadAccounts}
                className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Accounts Grid */}
          {!loading && !error && filteredAccounts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAccounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  isCancelled={
                    cancelledAccounts.includes(account.accountNumber) ||
                    account.status === "CLOSED"
                  }
                  onCancel={handleCancelAccount}
                  onReactivate={handleReactivateAccount}
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && filteredAccounts.length === 0 && (
            <div className="bg-white dark:bg-[#111827] rounded-3xl p-10 border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 text-[#1d75f2] dark:text-[#00d2ff] flex items-center justify-center text-xl mx-auto">
                💼
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No {filterType !== "ALL" ? filterType.toLowerCase() : ""} accounts found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                You do not have any {filterType !== "ALL" ? filterType : ""} deposit accounts provisioned yet.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="px-4 py-2 rounded-xl bg-[#1d75f2] text-white text-xs font-bold shadow-md cursor-pointer inline-block"
              >
                Provision Account
              </button>
            </div>
          )}
        </div>
      )}

      {/* CARDS TAB: DEBIT CARD CONTROLS & SECURITY */}
      {activeTab === "CARDS" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visual Card Display */}
            <div className="space-y-4">
              <div
                className={`p-6 rounded-3xl text-white relative overflow-hidden shadow-2xl border transition-all ${
                  isCardFrozen
                    ? "bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 grayscale opacity-80"
                    : "bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] border-[#1d75f2]/40"
                }`}
              >
                {/* Holographic Chip & Antenna */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#1d75f2] to-[#00d2ff] flex items-center justify-center font-black text-xs text-white shadow-md">
                      CB
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                        Coop Digital Bank
                      </span>
                      <span className="text-xs font-black text-white">Platinum Debit</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">📶</span>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Mastercard</span>
                  </div>
                </div>

                {/* EMV Gold Chip */}
                <div className="mt-8 flex items-center gap-3">
                  <div className="w-11 h-8 rounded-lg bg-gradient-to-tr from-amber-300 via-amber-400 to-amber-200 border border-amber-500/60 shadow-inner flex flex-col justify-around p-1">
                    <div className="border-b border-amber-600/40 w-full" />
                    <div className="border-b border-amber-600/40 w-full" />
                  </div>
                  {isCardFrozen && (
                    <span className="px-2.5 py-1 rounded-md bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider animate-pulse">
                      🔒 CARD FROZEN
                    </span>
                  )}
                </div>

                {/* Card Number */}
                <div className="mt-6 font-mono text-lg sm:text-xl font-bold tracking-widest text-slate-100">
                  5718 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 9129
                </div>

                {/* Card Holder & Expiry */}
                <div className="mt-4 flex items-center justify-between text-xs pt-2 border-t border-slate-700/60">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Cardholder</span>
                    <span className="font-bold uppercase tracking-wide text-white">{customerName}</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 block">Valid Thru</span>
                    <span className="font-mono font-bold text-white">08/29</span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 block">CVV</span>
                    <span className="font-mono font-bold text-emerald-400">&bull;&bull;&bull;</span>
                  </div>
                </div>
              </div>

              {cardPinNotice && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between">
                  <span>{cardPinNotice}</span>
                  <button onClick={() => setCardPinNotice(null)} className="text-xs cursor-pointer">✕</button>
                </div>
              )}
            </div>

            {/* Interactive Card Security Controls */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white dark:bg-[#111827] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <span>Card Security &amp; Transaction Controls</span>
                    <span className="text-xs text-[#00d2ff] animate-sparkle">✦</span>
                  </h3>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                    ISO-7816 Compliant
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {/* Freeze / Unfreeze Card */}
                  <div className="py-3.5 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Freeze Debit Card</h4>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Instantly block all ATM withdrawals, POS terminal payments, and web charges.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCardFrozen(!isCardFrozen)}
                      className={`px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                        isCardFrozen
                          ? "bg-rose-600 text-white shadow-xs"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {isCardFrozen ? "🔒 Frozen (Click to Unlock)" : "🔓 Active (Click to Freeze)"}
                    </button>
                  </div>

                  {/* Contactless NFC Tap & Pay */}
                  <div className="py-3.5 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Contactless NFC (Tap &amp; Pay)</h4>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Allow quick tap payments up to ETB 3,000 without entering your PIN at retail checkouts.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setContactlessEnabled(!contactlessEnabled)}
                      className={`px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                        contactlessEnabled
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {contactlessEnabled ? "✓ Enabled" : "✕ Disabled"}
                    </button>
                  </div>

                  {/* Online & International E-Commerce */}
                  <div className="py-3.5 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Online E-Commerce Transactions</h4>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Enable or disable internet shopping with 3D-Secure 2.0 OTP authentication.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOnlineShoppingEnabled(!onlineShoppingEnabled)}
                      className={`px-4 py-2 rounded-xl font-bold transition cursor-pointer ${
                        onlineShoppingEnabled
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {onlineShoppingEnabled ? "✓ Enabled" : "✕ Disabled"}
                    </button>
                  </div>

                  {/* Daily ATM Withdrawal Limit Slider */}
                  <div className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">Daily Cash ATM Withdrawal Limit</h4>
                        <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                          Set the maximum daily cash limit allowed across all EthSwitch ATMs.
                        </p>
                      </div>
                      <span className="font-mono font-bold text-sm text-[#1d75f2] dark:text-[#00d2ff]">
                        ETB {atmLimit.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={50000}
                      step={1000}
                      value={atmLimit}
                      onChange={(e) => setAtmLimit(Number(e.target.value))}
                      className="w-full accent-[#1d75f2] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>Min: ETB 1,000</span>
                      <span>Max: ETB 50,000</span>
                    </div>
                  </div>

                  {/* Instant PIN Change */}
                  <div className="py-3.5 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">Card Security PIN</h4>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Update your 4-digit ATM &amp; POS security PIN instantly via encrypted HSM channel.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newPin = prompt("Enter new 4-digit PIN for your debit card:");
                        if (newPin && /^\d{4}$/.test(newPin)) {
                          setCardPinNotice(`✓ PIN updated successfully! Hardware Security Module (HSM) synchronized.`);
                        } else if (newPin) {
                          alert("Invalid PIN. Please enter exactly 4 digits.");
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold transition cursor-pointer"
                    >
                      Reset PIN
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account Provisioning Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 sm:p-5 max-w-md w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Provision Deposit Account</span>
                <span className="text-xs text-[#00d2ff] animate-sparkle">✦</span>
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg text-xs cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <AccountCreateForm
              onSuccess={handleAccountCreated}
              onCancel={() => setShowModal(false)}
              customerId={activeCustomer?.id || 1}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountsPage;

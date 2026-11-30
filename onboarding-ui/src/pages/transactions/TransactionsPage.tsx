import { useState } from "react";
import { Link } from "react-router-dom";
import type { Transaction } from "../../types/transaction";
import { getTransactionHistory } from "../../services/transactionService";

export function TransactionsPage() {
  const [accountNumber, setAccountNumber] = useState("1006006943");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const loadTransactions = async () => {
    const trimmed = accountNumber.trim();
    if (!trimmed) {
      setError("Please enter a valid account number to search.");
      return;
    }

    if (!/^\d+$/.test(trimmed)) {
      setError("Account number must contain digits only.");
      return;
    }

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const data = await getTransactionHistory(trimmed);
      setTransactions(data);
    } catch (err: any) {
      console.error("Failed to load transactions:", err);
      setError("Failed to retrieve transaction history. Verify account number and backend server.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
          <Link to="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">Transactions</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Transaction History</span>
          <span className="text-xs text-blue-400 animate-sparkle">✦</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Settled debit and credit transaction records queried from the core banking ledger.
        </p>
      </div>

      {/* Account Search */}
      <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Account Number (10 Digits)
          </label>
          <input
            placeholder="e.g. 1006006943"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadTransactions()}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-semibold focus:bg-white dark:focus:bg-slate-750 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400 font-mono"
          />
        </div>

        <button
          onClick={loadTransactions}
          disabled={loading}
          className="self-end px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all disabled:opacity-60 cursor-pointer h-[42px] flex items-center justify-center gap-2"
        >
          {loading ? "Searching..." : "Retrieve History"}
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl text-rose-800 dark:text-rose-300 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Querying transaction ledger...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && searched && transactions.length === 0 && !error && (
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No Transactions Found</p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            No activity found for account #{accountNumber}.
          </p>
        </div>
      )}

      {/* Transaction Table */}
      {!loading && transactions.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-1.5">
              <span>Transaction Records ({transactions.length})</span>
              <span className="text-[10px] text-emerald-400 animate-sparkle">✦</span>
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full font-semibold border border-emerald-200 dark:border-emerald-850">
              All Settled
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px] bg-slate-50/50 dark:bg-slate-800/30">
                  <th className="py-2.5 px-3">Direction</th>
                  <th className="py-2.5 px-3">Reference</th>
                  <th className="py-2.5 px-3">Source Account</th>
                  <th className="py-2.5 px-3">Destination Account</th>
                  <th className="py-2.5 px-3">Date &amp; Time</th>
                  <th className="py-2.5 px-3 text-right">Amount (ETB)</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.map((tx) => {
                  const isDebit = tx.sourceAccount === accountNumber;
                  return (
                    <tr key={tx.referenceNumber} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            isDebit
                              ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                              : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900"
                          }`}
                        >
                          <span>{isDebit ? "Debit Out" : "Credit In"}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                        {tx.referenceNumber}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">{tx.sourceAccount}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-700 dark:text-slate-300">{tx.destinationAccount}</td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : ""}
                      </td>
                      <td className={`py-2.5 px-3 text-right font-bold text-xs font-mono ${isDebit ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                        {isDebit ? "-" : "+"} ETB {Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850 text-[10px] font-bold">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TransactionsPage;

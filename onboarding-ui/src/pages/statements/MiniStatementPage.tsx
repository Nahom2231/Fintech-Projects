import { useState } from "react";
import { Link } from "react-router-dom";
import { getMiniStatement } from "../../services/statementService";
import type { MiniStatement } from "../../types/MiniStatement";

export function MiniStatementPage() {
  const [accountNumber, setAccountNumber] = useState("1006006943");
  const [records, setRecords] = useState<MiniStatement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const loadStatement = async () => {
    const trimmed = accountNumber.trim();
    if (!trimmed) {
      setError("Please enter an account number.");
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
      const data = await getMiniStatement(trimmed);
      setRecords(data);
    } catch (err: any) {
      console.error("Mini statement error:", err);
      setError("Failed to retrieve mini statement. Ensure account exists and backend server is running.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
          <Link to="/dashboard" className="hover:text-[#1d75f2] dark:hover:text-[#00d2ff]">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800 dark:text-slate-200 font-medium">Statements</span>
          <span>/</span>
          <span className="text-[#1d75f2] dark:text-[#00d2ff] font-bold">Mini Statement</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <span>Mini Statement</span>
          <span className="text-xs text-[#00d2ff] animate-deepseek-spark">✦</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Latest 5 settled transactions for fast receipt lookup on the core ledger.
        </p>
      </div>

      {/* Account Search */}
      <div className="bg-white dark:bg-[#111827] p-5 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
            Account Number (10 Digits)
          </label>
          <input
            placeholder="e.g. 1006006943"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadStatement()}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0b0f19] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1d75f2] transition-all placeholder:text-slate-400 font-mono"
          />
        </div>

        <button
          onClick={loadStatement}
          disabled={loading}
          className="self-end px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1d75f2] to-[#00a3ff] hover:from-[#1565d8] text-white font-bold text-xs shadow-md shadow-[#1d75f2]/20 transition-all disabled:opacity-60 cursor-pointer h-[44px] flex items-center justify-center gap-2"
        >
          {loading ? "Searching..." : "Fetch Mini Statement"}
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-2xl text-rose-800 dark:text-rose-300 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="p-8 bg-white dark:bg-[#111827] rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
          <div className="w-7 h-7 border-3 border-[#1d75f2] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Querying transaction ledger...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && searched && records.length === 0 && !error && (
        <div className="p-8 text-center bg-white dark:bg-[#111827] rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No Recent Transactions Found</p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            No activity found for account #{accountNumber}.
          </p>
        </div>
      )}

      {/* Statement Table */}
      {!loading && records.length > 0 && (
        <div className="bg-white dark:bg-[#111827] rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-black text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2">
              <span>Account #{accountNumber}</span>
              <span className="text-[10px] text-[#00d2ff] animate-deepseek-spark">✦</span>
            </span>
            <span className="text-xs text-[#1d75f2] dark:text-[#00d2ff] bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full font-bold border border-blue-200 dark:border-blue-800">
              {records.length} Recent Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px] bg-slate-50/50 dark:bg-slate-800/20">
                  <th className="py-3 px-3">Item #</th>
                  <th className="py-3 px-3">Reference</th>
                  <th className="py-3 px-3">Date &amp; Time</th>
                  <th className="py-3 px-3 text-right">Settled Amount (ETB)</th>
                  <th className="py-3 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((row, idx) => (
                  <tr key={row.referenceNumber || idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-slate-400 font-bold">
                      #{idx + 1}
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {row.referenceNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                      {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : ""}
                    </td>
                    <td className="py-3 px-3 text-right font-black font-mono text-xs text-[#1d75f2] dark:text-[#00d2ff]">
                      ETB {Number(row.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-850 text-[10px] font-bold">
                        SETTLED
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default MiniStatementPage;

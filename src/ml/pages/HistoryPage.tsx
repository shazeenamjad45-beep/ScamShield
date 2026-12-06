import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Trash2,
  ArrowRight,
  Clock,
  Inbox,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Verdict } from '../ml/explainer';

export const HistoryPage: React.FC = () => {
  const { user, history, deleteScan, clearHistory } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'ALL' | Verdict>('ALL');

  const scamCount = history.filter((h) => h.verdict === 'SCAM').length;
  const riskyCount = history.filter((h) => h.verdict === 'RISKY').length;
  const safeCount = history.filter((h) => h.verdict === 'SAFE').length;
  const filtered = filter === 'ALL' ? history : history.filter((h) => h.verdict === filter);

  return (
    <div className="min-h-[calc(100vh-65px)] bg-gradient-to-b from-[#F2FBF7] to-white py-10 sm:py-14 animate-fade-up">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#059669]">
              {user?.name}’s Account
            </span>
            <h1 className="text-3xl font-extrabold text-[#1E293B] mt-1">
              Scan History
            </h1>
            <p className="text-sm text-[#1E293B]/65 mt-1">
              Private to your account. Click any scan to open its full report.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#10B981] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              New Scan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Scanned', value: history.length, accent: 'text-[#1E293B]' },
            { label: 'Scams Blocked', value: scamCount, accent: 'text-red-600' },
            { label: 'Risky / Caution', value: riskyCount, accent: 'text-amber-600' },
            { label: 'Likely Safe', value: safeCount, accent: 'text-[#059669]' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl p-5 border border-[#059669]/15 shadow-xs"
            >
              <p className="text-xs font-semibold text-[#1E293B]/60">{stat.label}</p>
              <p className={`text-3xl font-extrabold mt-1 ${stat.accent}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', 'SCAM', 'RISKY', 'SAFE'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === f
                  ? 'bg-[#059669] text-white shadow-sm'
                  : 'bg-white text-[#1E293B]/75 border border-[#059669]/15 hover:border-[#059669]'
              }`}
            >
              {f === 'ALL' ? 'All Scans' : f}
            </button>
          ))}
        </div>

        {/* History List */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#059669]/15">
            <div className="w-14 h-14 rounded-2xl bg-[#F2FBF7] text-[#059669] flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#1E293B]">No scans yet</h3>
            <p className="text-sm text-[#1E293B]/65 mt-1 max-w-md mx-auto">
              Every message, screenshot, call, or link you check will be saved privately to your
              account here.
            </p>
            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="mt-5 px-6 py-3 rounded-xl bg-[#059669] hover:bg-[#10B981] text-white text-sm font-bold cursor-pointer"
            >
              Go to Scanner
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const Icon =
                item.verdict === 'SCAM'
                  ? ShieldAlert
                  : item.verdict === 'RISKY'
                  ? AlertTriangle
                  : ShieldCheck;
              const badgeCls =
                item.verdict === 'SCAM'
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : item.verdict === 'RISKY'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-[#F2FBF7] text-[#059669] border-[#059669]/25';

              return (
                <div
                  key={item.id}
                  className="bg-white hover:bg-[#F2FBF7]/50 rounded-2xl p-5 border border-[#059669]/15 hover:border-[#059669]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/result/${item.id}`, { state: { result: item } })}
                    className="flex-1 text-left space-y-1.5 min-w-0 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeCls}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {item.verdict} • {item.riskScore}%
                      </span>
                      <span className="text-xs font-semibold text-[#1E293B]/60">
                        {item.categoryLabel}
                      </span>
                      <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-[#F2FBF7] text-[#059669] font-bold">
                        {item.source}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#1E293B] truncate max-w-2xl">
                      {item.originalText}
                    </p>
                  </button>

                  <div className="flex items-center gap-3 shrink-0 text-xs text-[#1E293B]/55">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteScan(item.id)}
                      className="p-1.5 rounded-lg text-[#1E293B]/45 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete this scan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

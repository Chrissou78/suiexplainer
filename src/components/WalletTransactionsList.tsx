"use client";

import { useEffect } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useWalletTransactions } from "@/hooks/useWalletTransactions";
import { LoadingSpinner } from "./LoadingSpinner";

interface WalletTransactionsListProps {
  onSelectTransaction: (digest: string) => void;
  isExplaining: boolean;
}

export function WalletTransactionsList({
  onSelectTransaction,
  isExplaining,
}: WalletTransactionsListProps) {
  const account = useCurrentAccount();
  const { transactions, isLoading, error, hasMore, fetchTransactions, reset } =
    useWalletTransactions();

  // Fetch transactions when wallet connects
  useEffect(() => {
    if (account?.address) {
      fetchTransactions();
    } else {
      reset();
    }
  }, [account?.address]);

  // Format timestamp
  const formatTime = (timestampMs: string | null) => {
    if (!timestampMs) return "Unknown";
    const date = new Date(Number(timestampMs));
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (!account) {
    return (
      <div className="bg-slate-800/30 rounded-xl p-6 text-center border border-dashed border-slate-700">
        <div className="text-4xl mb-3">👛</div>
        <p className="text-slate-400 mb-1">Connect your wallet</p>
        <p className="text-slate-500 text-sm">to see your recent transactions</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Your Transactions</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any transaction to explain it
          </p>
        </div>
        <button
          onClick={() => fetchTransactions()}
          disabled={isLoading}
          className="text-xs text-cyan-400 hover:text-cyan-300 disabled:opacity-50 flex items-center gap-1 cursor-pointer"
        >
          {isLoading ? <LoadingSpinner size="sm" /> : "↻"} Refresh
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="px-5 py-3 bg-red-500/10 border-b border-red-500/20">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && transactions.length === 0 && (
        <div className="px-5 py-12 text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-3 text-cyan-400" />
          <p className="text-slate-400 text-sm">Loading your transactions...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && transactions.length === 0 && !error && (
        <div className="px-5 py-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-400">No transactions found</p>
          <p className="text-slate-500 text-sm mt-1">
            Transactions you send will appear here
          </p>
        </div>
      )}

      {/* Transaction List */}
      {transactions.length > 0 && (
        <div className="max-h-80 overflow-y-auto">
          {transactions.map((tx) => (
            <button
              key={tx.digest}
              onClick={() => onSelectTransaction(tx.digest)}
              disabled={isExplaining}
              className="w-full px-5 py-3 flex items-center gap-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/30 last:border-b-0 disabled:opacity-50 disabled:cursor-not-allowed text-left cursor-pointer"
            >
              {/* Status Indicator */}
              <div
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  tx.status === "success" ? "bg-green-400" : "bg-red-400"
                }`}
              />

              {/* Transaction Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-slate-300">
                    {tx.digest.slice(0, 8)}...{tx.digest.slice(-6)}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-400">
                    {tx.kind}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                  <span>{formatTime(tx.timestampMs)}</span>
                  <span>•</span>
                  <span>{tx.gasUsed} SUI gas</span>
                </div>
              </div>

              {/* Arrow */}
              <svg
                className="w-4 h-4 text-slate-500 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && (
        <div className="px-5 py-3 border-t border-slate-700/50">
          <button
            onClick={() => fetchTransactions(true)}
            disabled={isLoading}
            className="w-full py-2 text-sm text-cyan-400 hover:text-cyan-300 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" />
                Loading...
              </>
            ) : (
              <>Load more transactions</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

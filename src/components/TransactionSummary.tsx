"use client";

import type { ParsedTransaction, NameMap } from "@/types";
import { truncateAddress, formatTimestamp } from "@/lib/formatters";
import { TRANSACTION_TYPES } from "@/lib/constants";

interface TransactionSummaryProps {
  transaction: ParsedTransaction;
  nameMap: NameMap;
}

export function TransactionSummary({ transaction }: TransactionSummaryProps) {
  // Render text with **bold** markers
  const renderSummaryText = (text: string) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <span key={i} className="font-semibold text-white">
            {part.slice(2, -2)}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const hasSenderName = transaction.senderName !== null;
  const typeConfig = TRANSACTION_TYPES[transaction.transactionType] || TRANSACTION_TYPES.unknown;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
      {/* Transaction Type Header - Prominent Title */}
      <div className={`px-6 py-5 border-b border-slate-700/50 ${typeConfig.bgColor.replace('border-', 'bg-').split(' ')[0]}/10`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Icon */}
            <div className={`text-4xl`}>
              {typeConfig.icon}
            </div>
            
            {/* Title & Protocol */}
            <div>
              <h2 className={`text-2xl font-bold ${typeConfig.color}`}>
                {typeConfig.label}
              </h2>
              {transaction.protocol && (
                <p className="text-sm text-slate-400 mt-0.5">
                  via <span className="text-slate-300 font-medium">{transaction.protocol}</span>
                </p>
              )}
            </div>
          </div>

          {/* Status Badge */}
          <div className="flex flex-col items-end gap-2">
            <span
              className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                transaction.status === "success"
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-red-500/20 text-red-400 border border-red-500/30"
              }`}
            >
              {transaction.status === "success" ? "✓ Success" : "✗ Failed"}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Metadata Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">Digest</p>
            <p className="font-mono text-slate-300 text-sm">
              {truncateAddress(transaction.digest, 6, 4)}
            </p>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">Time</p>
            <p className="text-slate-300 text-sm">{formatTimestamp(transaction.timestampMs)}</p>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">From</p>
            <p
              className={`text-sm truncate ${
                hasSenderName ? "text-cyan-400 font-semibold" : "font-mono text-slate-300"
              }`}
            >
              {transaction.senderName || truncateAddress(transaction.sender)}
            </p>
          </div>

          <div className="bg-slate-900/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">Gas</p>
            <p className="text-slate-300 text-sm">
              {transaction.gas.total} <span className="text-slate-500">SUI</span>
            </p>
          </div>
        </div>

        {/* Summary List */}
        <div>
          <h3 className="text-sm font-semibold text-slate-400 mb-3">Details</h3>
          <ul className="space-y-2">
            {transaction.summaries.map((summary, i) => (
              <li
                key={i}
                className="bg-slate-900/50 rounded-lg px-4 py-3 text-slate-300 text-sm leading-relaxed"
              >
                {renderSummaryText(summary)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

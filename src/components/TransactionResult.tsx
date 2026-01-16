"use client";

import type { ParsedTransaction, NameMap } from "@/types";
import { TransactionSummary } from "./TransactionSummary";
import { FlowDiagram } from "./FlowDiagram";
import { SuiNSNamesCard } from "./SuiNSNamesCard";
import { GasBreakdownCard } from "./GasBreakdownCard";
import { MoveCallsCard } from "./MoveCallsCard";
import { ObjectChangesCard } from "./ObjectChangesCard";
import { BalanceChangesCard } from "./BalanceChangesCard";
import { DeFiOperationCard } from "./DeFiOperationCard";
import { useSuiClientContext } from "@mysten/dapp-kit";

interface TransactionResultProps {
  transaction: ParsedTransaction;
  nameMap: NameMap;
  onReset: () => void;
}

export function TransactionResult({ transaction, nameMap, onReset }: TransactionResultProps) {
  const { network } = useSuiClientContext();
  const explorerUrl = `https://suiscan.xyz/${network}/tx/${transaction.digest}`;

  return (
    <div className="space-y-4">
      {/* Navigation Bar */}
      <div className="flex items-center justify-between bg-slate-800/30 rounded-xl px-4 py-3">
        <button
          onClick={onReset}
          className="text-sm text-slate-400 hover:text-white flex items-center gap-2 cursor-pointer transition-colors"
        >
          <span>←</span>
          <span>Back</span>
        </button>

        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors"
        >
          <span>View on Suiscan</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      </div>

      {/* Main Summary */}
      <TransactionSummary transaction={transaction} nameMap={nameMap} />

      {/* DeFi Operation Card */}
      {transaction.defiOperation && (
        <DeFiOperationCard 
          operation={transaction.defiOperation} 
          senderAddress={transaction.sender}
          senderName={transaction.senderName}
        />
      )}

      {/* Flow Visualization */}
      <FlowDiagram transaction={transaction} nameMap={nameMap} />

      {/* SuiNS Names */}
      <SuiNSNamesCard nameMap={nameMap} />

      {/* Details Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <GasBreakdownCard gas={transaction.gas} />
        <MoveCallsCard calls={transaction.moveCalls} />
      </div>

      {/* Object Changes */}
      <ObjectChangesCard changes={transaction.objectChanges} />

      {/* Balance Changes */}
      <BalanceChangesCard changes={transaction.enhancedBalanceChanges} nameMap={nameMap} />

      {/* Bottom Actions */}
      <div className="flex gap-3">
        <button
          onClick={onReset}
          className="flex-1 py-4 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-300 hover:bg-slate-700/50 hover:text-white hover:border-slate-600 transition-all font-medium cursor-pointer"
        >
          🔄 Explain Another Transaction
        </button>

        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-4 bg-cyan-500/20 border border-cyan-500/30 rounded-xl text-cyan-400 hover:bg-cyan-500/30 transition-all font-medium flex items-center gap-2"
        >
          <span>Full Details</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}

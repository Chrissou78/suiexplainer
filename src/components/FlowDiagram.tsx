"use client";

import type { ParsedTransaction, NameMap } from "@/types";
import { truncateAddress, formatAddressWithName } from "@/lib/formatters";

interface FlowDiagramProps {
  transaction: ParsedTransaction;
  nameMap: NameMap;
}

export function FlowDiagram({ transaction, nameMap }: FlowDiagramProps) {
  // For DeFi, we already show the DeFiOperationCard
  if (transaction.defiOperation) {
    return null;
  }

  // Collect transfers: who sent what to whom
  const transfers: Array<{
    from: string;
    to: string;
    amount: string;
    symbol: string;
  }> = [];

  // Group by coin and find sender/receiver pairs
  const balancesByCoin = new Map<string, typeof transaction.enhancedBalanceChanges>();
  transaction.enhancedBalanceChanges.forEach((b) => {
    if (!balancesByCoin.has(b.coinType)) {
      balancesByCoin.set(b.coinType, []);
    }
    balancesByCoin.get(b.coinType)!.push(b);
  });

  balancesByCoin.forEach((balances, coinType) => {
    const senders = balances.filter((b) => !b.isPositive);
    const receivers = balances.filter((b) => b.isPositive);

    senders.forEach((sender) => {
      receivers.forEach((receiver) => {
        // Check if amounts roughly match
        const senderAmt = sender.amountRaw;
        const receiverAmt = receiver.amountRaw;
        if (receiverAmt >= (senderAmt * 95n) / 100n && receiverAmt <= (senderAmt * 105n) / 100n) {
          transfers.push({
            from: sender.owner,
            to: receiver.owner,
            amount: receiver.amountFormatted,
            symbol: receiver.coinSymbol,
          });
        }
      });
    });
  });

  if (transfers.length === 0) {
    return null;
  }

  const formatAddr = (addr: string) => {
    const { display, hasName } = formatAddressWithName(addr, nameMap);
    return { display, hasName };
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-5">Transfer Flow</h3>

      <div className="space-y-4">
        {transfers.map((transfer, i) => {
          const from = formatAddr(transfer.from);
          const to = formatAddr(transfer.to);

          return (
            <div
              key={i}
              className="flex items-center gap-3 bg-slate-900/50 rounded-xl p-4"
            >
              {/* From */}
              <div className="flex-1 text-center">
                <div
                  className={`px-4 py-2 rounded-lg inline-block ${
                    from.hasName
                      ? "bg-cyan-500/20 border border-cyan-500/30"
                      : "bg-slate-700 border border-slate-600"
                  }`}
                >
                  <span className={from.hasName ? "text-cyan-400 font-semibold" : "text-slate-300 font-mono text-sm"}>
                    {from.display}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Sender</p>
              </div>

              {/* Arrow with Amount */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full">
                  <span className="text-white font-semibold">{transfer.amount}</span>
                  <span className="text-slate-400 text-sm">{transfer.symbol}</span>
                </div>
                <div className="flex items-center text-cyan-500">
                  <div className="w-8 h-0.5 bg-gradient-to-r from-slate-600 to-cyan-500"></div>
                  <svg className="w-4 h-4 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>

              {/* To */}
              <div className="flex-1 text-center">
                <div
                  className={`px-4 py-2 rounded-lg inline-block ${
                    to.hasName
                      ? "bg-cyan-500/20 border border-cyan-500/30"
                      : "bg-slate-700 border border-slate-600"
                  }`}
                >
                  <span className={to.hasName ? "text-cyan-400 font-semibold" : "text-slate-300 font-mono text-sm"}>
                    {to.display}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">Recipient</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

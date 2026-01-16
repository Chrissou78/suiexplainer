"use client";

import type { EnhancedBalanceChange, NameMap } from "@/types";
import { truncateAddress, isLPToken } from "@/lib/formatters";
import Image from 'next/image';

interface BalanceChangesCardProps {
  changes: EnhancedBalanceChange[];
  nameMap: NameMap;
}

export function BalanceChangesCard({ changes, nameMap }: BalanceChangesCardProps) {
  if (changes.length === 0) return null;

  // Group changes by owner
  const groupedByOwner = changes.reduce((acc, change) => {
    if (!acc[change.owner]) {
      acc[change.owner] = [];
    }
    acc[change.owner].push(change);
    return acc;
  }, {} as Record<string, EnhancedBalanceChange[]>);

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4">
        Balance Changes
        <span className="ml-2 text-sm font-normal text-slate-400">
          ({changes.length} token{changes.length > 1 ? "s" : ""})
        </span>
      </h3>

      <div className="space-y-4">
        {Object.entries(groupedByOwner).map(([owner, ownerChanges]) => {
          const name = nameMap.get(owner);

          return (
            <div key={owner} className="bg-slate-900/50 rounded-lg p-4">
              {/* Owner Header */}
              <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-700/50">
                <span className="text-xs text-slate-500">Address:</span>
                <span
                  className={
                    name
                      ? "text-cyan-400 font-semibold text-sm"
                      : "font-mono text-slate-400 text-sm"
                  }
                >
                  {name || truncateAddress(owner)}
                </span>
              </div>

              {/* Token Changes */}
              <div className="space-y-2">
                {ownerChanges.map((change, i) => {
                  const isLP = isLPToken(change.coinType);

                  return (
                    <div key={i} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-3">
                        {/* Token Icon */}
                        {change.iconUrl ? (
                          <Image
                            src={change.iconUrl}
                            alt={change.coinSymbol}
                            width={24}
                            height={24}
                            className="w-6 h-6 rounded-full"
                            unoptimized
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        ) : (
                          <span className="text-lg">{isLP ? "🎫" : "🪙"}</span>
                        )}

                        {/* Token Info */}
                        <div>
                          <span className="text-slate-200 font-medium">
                            {isLP ? "LP Token" : change.coinSymbol}
                          </span>
                          {change.coinName && change.coinName !== change.coinSymbol && !isLP && (
                            <span className="ml-2 text-xs text-slate-500">
                              ({change.coinName})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Amount */}
                      <span
                        className={`font-mono font-semibold ${
                          change.isPositive ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {change.isPositive ? "+" : "-"}
                        {change.amountFormatted}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

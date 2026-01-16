"use client";

import Image from "next/image";
import type { DeFiOperation } from "@/types";
import { ACTION_ICONS } from "@/lib/constants";
import { isLPToken } from "@/lib/formatters";

interface DeFiOperationCardProps {
  operation: DeFiOperation;
  senderAddress: string;
  senderName: string | null;
}

export function DeFiOperationCard({ operation, senderAddress, senderName }: DeFiOperationCardProps) {
  const icon = ACTION_ICONS[operation.type] || "🔹";
  const protocolName = operation.protocol || "Protocol";
  const userDisplay = senderName || `${senderAddress.slice(0, 6)}...${senderAddress.slice(-4)}`;

  return (
    <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/30">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <span className="text-3xl">{icon}</span>
        <div>
          <h3 className="text-lg font-bold text-white">{operation.description}</h3>
          <p className="text-sm text-slate-400">
            <span className="text-cyan-400 font-medium">{userDisplay}</span>
            {" ↔ "}
            <span className="text-purple-400 font-medium">{protocolName}</span>
          </p>
        </div>
      </div>

      {/* Flow Visualization */}
      <div className="relative">
        {/* User Side */}
        <div className="flex items-center gap-4">
          {/* User Box */}
          <div className="flex-shrink-0 w-32 text-center">
            <div className="bg-cyan-500/20 border border-cyan-500/30 rounded-xl px-3 py-2">
              <div className="text-xs text-slate-400">You</div>
              <div className="text-cyan-400 font-semibold text-sm truncate">
                {userDisplay}
              </div>
            </div>
          </div>

          {/* Flow Arrows & Tokens */}
          <div className="flex-1 space-y-3">
            {/* Tokens Out (User → Protocol) */}
            {operation.tokensOut.map((token, i) => {
              const isLP = isLPToken(token.coinType);
              return (
                <div key={`out-${i}`} className="flex items-center gap-2">
                  <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5 flex-1">
                    {token.iconUrl ? (
                      <Image 
                        src={token.iconUrl} 
                        alt="" 
                        width={20}
                        height={20}
                        className="w-5 h-5 rounded-full" 
                        unoptimized
                      />
                    ) : (
                      <span>{isLP ? "🎫" : "🪙"}</span>
                    )}
                    <span className="text-red-400 font-mono font-medium">
                      -{token.amountFormatted}
                    </span>
                    <span className="text-slate-400 text-sm">
                      {isLP ? "LP Token" : token.coinSymbol}
                    </span>
                  </div>
                  <span className="text-red-400">→</span>
                </div>
              );
            })}

            {/* Tokens In (Protocol → User) */}
            {operation.tokensIn.map((token, i) => {
              const isLP = isLPToken(token.coinType);
              return (
                <div key={`in-${i}`} className="flex items-center gap-2">
                  <span className="text-green-400">←</span>
                  <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-1.5 flex-1">
                    {token.iconUrl ? (
                      <Image 
                        src={token.iconUrl} 
                        alt="" 
                        width={20}
                        height={20}
                        className="w-5 h-5 rounded-full" 
                        unoptimized
                      />
                    ) : (
                      <span>{isLP ? "🎫" : "🪙"}</span>
                    )}
                    <span className="text-green-400 font-mono font-medium">
                      +{token.amountFormatted}
                    </span>
                    <span className="text-slate-400 text-sm">
                      {isLP ? "LP Token" : token.coinSymbol}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Protocol Box */}
          <div className="flex-shrink-0 w-32 text-center">
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-xl px-3 py-2">
              <div className="text-xs text-slate-400">Protocol</div>
              <div className="text-purple-400 font-semibold text-sm">
                {protocolName}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-5 pt-4 border-t border-slate-700/50">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2 py-1 bg-slate-800 rounded text-slate-400">
            Type: <span className="text-slate-300 capitalize">{operation.type.replace(/_/g, " ")}</span>
          </span>
          {operation.tokensOut.length > 0 && (
            <span className="px-2 py-1 bg-red-500/10 rounded text-red-400">
              {operation.tokensOut.length} token{operation.tokensOut.length > 1 ? "s" : ""} sent
            </span>
          )}
          {operation.tokensIn.length > 0 && (
            <span className="px-2 py-1 bg-green-500/10 rounded text-green-400">
              {operation.tokensIn.length} token{operation.tokensIn.length > 1 ? "s" : ""} received
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

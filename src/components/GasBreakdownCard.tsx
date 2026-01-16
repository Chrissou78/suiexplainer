"use client";

import type { GasBreakdown } from "@/types";

interface GasBreakdownCardProps {
  gas: GasBreakdown;
}

export function GasBreakdownCard({ gas }: GasBreakdownCardProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4">Gas Breakdown</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400">Computation</span>
          <span className="text-slate-200 font-mono">{gas.computationCost} SUI</span>
        </div>

        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400">Storage</span>
          <span className="text-slate-200 font-mono">{gas.storageCost} SUI</span>
        </div>

        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-400">Rebate</span>
          <span className="text-green-400 font-mono">-{gas.storageRebate} SUI</span>
        </div>

        <div className="border-t border-slate-700/50 pt-3 flex justify-between items-center">
          <span className="text-white font-semibold">Total</span>
          <span className="text-cyan-400 font-semibold font-mono">{gas.total} SUI</span>
        </div>
      </div>
    </div>
  );
}

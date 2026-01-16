"use client";

import type { MoveCallInfo } from "@/types";
import { getPackageName } from "@/lib/formatters";

interface MoveCallsCardProps {
  calls: MoveCallInfo[];
}

export function MoveCallsCard({ calls }: MoveCallsCardProps) {
  if (calls.length === 0) return null;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4">
        Move Calls
        <span className="ml-2 text-sm font-normal text-slate-400">({calls.length})</span>
      </h3>

      <div className="space-y-3">
        {calls.map((call, i) => (
          <div key={i} className="bg-slate-900/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 text-xs text-slate-500">
              <span>Package:</span>
              <span className="font-mono text-slate-400">{getPackageName(call.package)}</span>
            </div>

            <div className="font-mono text-cyan-400 text-sm break-all">
              {call.module}::<span className="text-white">{call.function}</span>
            </div>

            {call.typeArguments.length > 0 && (
              <div className="mt-2 text-xs text-slate-500">
                Type args: {call.typeArguments.length}
              </div>
            )}

            {call.arguments.length > 0 && (
              <div className="mt-1 text-xs text-slate-500">Arguments: {call.arguments.length}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import type { NameMap } from "@/types";
import { truncateAddress } from "@/lib/formatters";

interface SuiNSNamesCardProps {
  nameMap: NameMap;
}

export function SuiNSNamesCard({ nameMap }: SuiNSNamesCardProps) {
  const resolvedEntries = Array.from(nameMap.entries()).filter(([, name]) => name !== null);

  if (resolvedEntries.length === 0) return null;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <span>🏷️</span>
        <span>SuiNS Names Resolved</span>
      </h3>

      <div className="space-y-2">
        {resolvedEntries.map(([address, name]) => (
          <div
            key={address}
            className="flex items-center justify-between bg-slate-900/50 rounded-lg px-4 py-3 text-sm"
          >
            <span className="font-mono text-slate-400">{truncateAddress(address)}</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">→</span>
              <span className="text-cyan-400 font-semibold">{name}</span>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500 mt-4">
        Powered by{" "}
        <a
          href="https://suins.io"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-400 hover:underline"
        >
          SuiNS
        </a>
      </p>
    </div>
  );
}

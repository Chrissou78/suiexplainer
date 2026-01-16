"use client";

import type { SuiObjectChange } from "@mysten/sui/client";
import { truncateAddress, simplifyObjectType } from "@/lib/formatters";

interface ObjectChangesCardProps {
  changes: SuiObjectChange[];
}

const TYPE_STYLES: Record<string, string> = {
  created: "bg-green-500/20 text-green-400 border-green-500/30",
  mutated: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  transferred: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  deleted: "bg-red-500/20 text-red-400 border-red-500/30",
  wrapped: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  published: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
};

export function ObjectChangesCard({ changes }: ObjectChangesCardProps) {
  if (changes.length === 0) return null;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4">
        Object Changes
        <span className="ml-2 text-sm font-normal text-slate-400">({changes.length})</span>
      </h3>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {changes.map((change, i) => {
          const style = TYPE_STYLES[change.type] || "bg-slate-500/20 text-slate-400";
          const objectId = "objectId" in change ? change.objectId : null;
          const objectType =
            "objectType" in change ? simplifyObjectType(String(change.objectType)) : null;

          return (
            <div
              key={i}
              className="flex flex-wrap items-center gap-2 bg-slate-900/50 rounded-lg px-4 py-3 text-sm"
            >
              <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${style}`}>
                {change.type}
              </span>

              {objectId && (
                <span className="font-mono text-slate-400">{truncateAddress(objectId)}</span>
              )}

              {objectType && (
                <span className="text-slate-500 truncate max-w-[200px]">{objectType}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

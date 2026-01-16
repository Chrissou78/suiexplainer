'use client';

import type { BalanceChange } from '@mysten/sui/client';
import type { NameMap } from '@/types';
import { truncateAddress, formatSUI } from '@/lib/formatters';

interface BalanceChangesCardProps {
  changes: BalanceChange[];
  nameMap: NameMap;
}

export function BalanceChangesCard({ changes, nameMap }: BalanceChangesCardProps) {
  if (changes.length === 0) return null;

  const getOwnerAddress = (owner: BalanceChange['owner']): string => {
    if (typeof owner === 'object' && 'AddressOwner' in owner) {
      return owner.AddressOwner;
    }
    return '';
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-lg font-bold text-white mb-4">
        Balance Changes
        <span className="ml-2 text-sm font-normal text-slate-400">({changes.length})</span>
      </h3>
      
      <div className="space-y-2">
        {changes.map((change, i) => {
          const address = getOwnerAddress(change.owner);
          const name = nameMap.get(address);
          const amount = BigInt(change.amount);
          const isPositive = amount > 0n;

          return (
            <div
              key={i}
              className="flex items-center justify-between bg-slate-900/50 rounded-lg px-4 py-3"
            >
              <span className={name ? 'text-cyan-400 font-semibold' : 'font-mono text-slate-400'}>
                {name || truncateAddress(address)}
              </span>
              
              <span
                className={`font-mono font-semibold ${
                  isPositive ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {isPositive ? '+' : ''}
                {formatSUI(change.amount)} SUI
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

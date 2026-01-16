"use client";

import { useSuiClientContext } from "@mysten/dapp-kit";

const NETWORKS = [
  { value: "mainnet", label: "Mainnet" },
  { value: "testnet", label: "Testnet" },
  { value: "devnet", label: "Devnet" },
] as const;

export function NetworkSelector() {
  const ctx = useSuiClientContext();

  return (
    <div className="flex gap-2">
      {NETWORKS.map((network) => (
        <button
          key={network.value}
          onClick={() => ctx.selectNetwork(network.value)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            ctx.network === network.value
              ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/25"
              : "bg-slate-700 text-slate-300 hover:bg-slate-600"
          }`}
        >
          {network.label}
        </button>
      ))}
    </div>
  );
}

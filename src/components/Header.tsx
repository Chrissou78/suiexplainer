"use client";

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

export function Header() {
  const account = useCurrentAccount();

  return (
    <header className="mb-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center text-xl">
            🔍
          </div>
          <div className="hidden sm:block">
            <h2 className="font-bold text-white">Sui Explainer</h2>
            <p className="text-xs text-slate-500">Transaction decoder</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {account && (
            <div className="hidden md:flex items-center gap-2 bg-slate-800/50 rounded-lg px-3 py-1.5 text-sm border border-slate-700/50">
              <span className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-slate-400">
                {account.address.slice(0, 6)}...{account.address.slice(-4)}
              </span>
            </div>
          )}
          <ConnectButton connectText="Connect Wallet" />
        </div>
      </div>

      {/* Hero */}
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          Sui Transaction Explainer
        </h1>

        <p className="text-slate-400 text-lg mb-2">
          Understand what happened in any Sui transaction
        </p>

        <p className="text-slate-500 text-sm">
          Powered by{" "}
          <a
            href="https://suins.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 underline"
          >
            SuiNS
          </a>{" "}
          for human-readable names
        </p>
      </div>
    </header>
  );
}

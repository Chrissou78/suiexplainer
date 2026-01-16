"use client";

import { useState, useCallback, type KeyboardEvent } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { NetworkSelector } from "./NetworkSelector";
import { LoadingSpinner } from "./LoadingSpinner";
import { WalletTransactionsList } from "./WalletTransactionsList";

interface TransactionInputProps {
  onSubmit: (digest: string) => void;
  isLoading: boolean;
}

type InputMode = "manual" | "wallet";

export function TransactionInput({ onSubmit, isLoading }: TransactionInputProps) {
  const account = useCurrentAccount();
  const [inputValue, setInputValue] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>(account ? "wallet" : "manual");

  const handleSubmit = useCallback(() => {
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSubmit(trimmed);
    }
  }, [inputValue, onSubmit]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !isLoading) {
        handleSubmit();
      }
    },
    [handleSubmit, isLoading]
  );

  const handleSelectFromWallet = useCallback(
    (digest: string) => {
      onSubmit(digest);
    },
    [onSubmit]
  );

  return (
    <div className="space-y-4 mb-6">
      {/* Network Selector */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-5 border border-slate-700/50">
        <label className="block text-sm text-slate-400 mb-2">Select Network</label>
        <NetworkSelector />
      </div>

      {/* Input Mode Tabs */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-slate-700/50">
          <button
            onClick={() => setInputMode("manual")}
            className={`flex-1 px-5 py-3 text-sm font-medium transition-colors cursor-pointer ${
              inputMode === "manual"
                ? "text-cyan-400 bg-slate-700/30 border-b-2 border-cyan-400"
                : "text-slate-400 hover:text-slate-300 hover:bg-slate-700/20"
            }`}
          >
            🔍 Enter Transaction Hash
          </button>
          <button
            onClick={() => setInputMode("wallet")}
            className={`flex-1 px-5 py-3 text-sm font-medium transition-colors cursor-pointer ${
              inputMode === "wallet"
                ? "text-cyan-400 bg-slate-700/30 border-b-2 border-cyan-400"
                : "text-slate-400 hover:text-slate-300 hover:bg-slate-700/20"
            }`}
          >
            👛 My Wallet Transactions
            {account && (
              <span className="ml-2 w-2 h-2 bg-green-400 rounded-full inline-block" />
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5">
          {inputMode === "manual" ? (
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Transaction Digest or URL
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Paste transaction digest or explorer URL..."
                  disabled={isLoading}
                  className="flex-1 bg-slate-900/80 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all font-mono text-sm disabled:opacity-50"
                />
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !inputValue.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold text-white hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[130px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      <span>Loading</span>
                    </>
                  ) : (
                    "Explain"
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Supports raw digests and URLs from Suiscan, SuiExplorer, and Suivision
              </p>
            </div>
          ) : (
            <WalletTransactionsList
              onSelectTransaction={handleSelectFromWallet}
              isExplaining={isLoading}
            />
          )}
        </div>
      </div>
    </div>
  );
}

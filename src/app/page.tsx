"use client";

import { Header } from "@/components/Header";
import { TransactionInput } from "@/components/TransactionInput";
import { TransactionResult } from "@/components/TransactionResult";
import { ErrorAlert } from "@/components/ErrorAlert";
import { useTransactionExplainer } from "@/hooks/useTransactionExplainer";

export default function HomePage() {
  const { transaction, nameMap, isLoading, error, explainTransaction, reset } =
    useTransactionExplainer();

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Header />

        {/* Show input when no result */}
        {!transaction && (
          <TransactionInput onSubmit={explainTransaction} isLoading={isLoading} />
        )}

        {/* Error */}
        {error && <ErrorAlert message={error} onDismiss={reset} />}

        {/* Result */}
        {transaction && (
          <TransactionResult transaction={transaction} nameMap={nameMap} onReset={reset} />
        )}

        {/* Footer */}
        <footer className="text-center mt-16 pb-8 text-slate-500 text-sm">
          <p className="mb-2">Built for the Sui Ecosystem</p>
          <p>
            <a
              href="https://suins.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline"
            >
              SuiNS
            </a>
            {" • "}
            <a
              href="https://sui.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline"
            >
              Sui
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}

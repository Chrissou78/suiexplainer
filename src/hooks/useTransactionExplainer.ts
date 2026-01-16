"use client";

import { useState, useCallback } from "react";
import { useSuiClient } from "@mysten/dapp-kit";
import { useSuiNSResolver } from "./useSuiNSResolver";
import { useCoinMetadata } from "./useCoinMetadata";
import { parseTransaction, extractAddresses, extractCoinTypes } from "@/lib/transaction-parser";
import { extractDigest, isValidDigest } from "@/lib/formatters";
import type { ParsedTransaction, NameMap } from "@/types";

interface UseTransactionExplainerReturn {
  transaction: ParsedTransaction | null;
  nameMap: NameMap;
  isLoading: boolean;
  error: string | null;
  explainTransaction: (input: string) => Promise<void>;
  reset: () => void;
}

export function useTransactionExplainer(): UseTransactionExplainerReturn {
  const suiClient = useSuiClient();
  const { resolveAddresses } = useSuiNSResolver();
  const { getMultipleCoinMetadata } = useCoinMetadata();

  const [transaction, setTransaction] = useState<ParsedTransaction | null>(null);
  const [nameMap, setNameMap] = useState<NameMap>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const explainTransaction = useCallback(
    async (input: string) => {
      setIsLoading(true);
      setError(null);
      setTransaction(null);
      setNameMap(new Map());

      try {
        // Extract and validate digest
        const digest = extractDigest(input);

        if (!isValidDigest(digest)) {
          throw new Error("Invalid transaction digest. Please check the format and try again.");
        }

        // Fetch transaction from blockchain
        const txResponse = await suiClient.getTransactionBlock({
          digest,
          options: {
            showInput: true,
            showEffects: true,
            showEvents: true,
            showObjectChanges: true,
            showBalanceChanges: true,
          },
        });

        // Cast to any to avoid type mismatch between @mysten/dapp-kit and @mysten/sui
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tx = txResponse as any;

        // Extract all coin types from balance changes
        const coinTypes = extractCoinTypes(tx);

        // Fetch coin metadata and SuiNS names in parallel
        const [coinMetadataMap, resolvedNames] = await Promise.all([
          getMultipleCoinMetadata(coinTypes),
          resolveAddresses(extractAddresses(tx)),
        ]);

        setNameMap(resolvedNames);

        // Parse transaction with resolved names AND coin metadata
        const parsed = parseTransaction(tx, resolvedNames, coinMetadataMap);
        setTransaction(parsed);

      } catch (err: unknown) {
        console.error("Error explaining transaction:", err);

        const message = err instanceof Error ? err.message : "Unknown error";

        if (message.includes("Could not find the referenced transaction")) {
          setError("Transaction not found. Please check the digest and selected network.");
        } else if (message.includes("Invalid")) {
          setError(message);
        } else {
          setError("Failed to fetch transaction. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [suiClient, resolveAddresses, getMultipleCoinMetadata]
  );

  const reset = useCallback(() => {
    setTransaction(null);
    setNameMap(new Map());
    setError(null);
  }, []);

  return {
    transaction,
    nameMap,
    isLoading,
    error,
    explainTransaction,
    reset,
  };
}

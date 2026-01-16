"use client";

import { useState, useCallback } from "react";
import { useCurrentAccount, useSuiClient } from "@mysten/dapp-kit";
import type { SuiTransactionBlockResponse } from "@mysten/sui/client";

interface WalletTransaction {
  digest: string;
  timestampMs: string | null;
  status: "success" | "failure";
  kind: string;
  gasUsed: string;
}

interface UseWalletTransactionsReturn {
  transactions: WalletTransaction[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  cursor: string | null;
  fetchTransactions: (loadMore?: boolean) => Promise<void>;
  reset: () => void;
}

const PAGE_SIZE = 30;

export function useWalletTransactions(): UseWalletTransactionsReturn {
  const account = useCurrentAccount();
  const suiClient = useSuiClient();

  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);

  const parseTransaction = (tx: SuiTransactionBlockResponse): WalletTransaction => {
    const gasUsed = tx.effects?.gasUsed;
    let totalGas = "0";
    
    if (gasUsed) {
      const computation = BigInt(gasUsed.computationCost);
      const storage = BigInt(gasUsed.storageCost);
      const rebate = BigInt(gasUsed.storageRebate);
      const total = computation + storage - rebate;
      totalGas = (Number(total) / 1_000_000_000).toFixed(4);
    }

    // Determine transaction kind
    let kind = "Unknown";
    const txData = tx.transaction?.data?.transaction;
    if (txData && "kind" in txData) {
      kind = txData.kind as string;
    } else if (txData && "transactions" in txData) {
      const txTypes = new Set<string>();
      const transactions = txData.transactions as Array<Record<string, unknown>>;
      
      for (const t of transactions) {
        if ("MoveCall" in t) txTypes.add("Move Call");
        if ("TransferObjects" in t) txTypes.add("Transfer");
        if ("SplitCoins" in t) txTypes.add("Split");
        if ("MergeCoins" in t) txTypes.add("Merge");
        if ("Publish" in t) txTypes.add("Publish");
        if ("Upgrade" in t) txTypes.add("Upgrade");
      }
      
      kind = txTypes.size > 0 ? Array.from(txTypes).join(", ") : "PTB";
    }

    return {
      digest: tx.digest,
      timestampMs: tx.timestampMs || null,
      status: tx.effects?.status?.status === "success" ? "success" : "failure",
      kind,
      gasUsed: totalGas,
    };
  };

  const fetchTransactions = useCallback(
    async (loadMore = false) => {
      if (!account?.address) {
        setError("Please connect your wallet first");
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await suiClient.queryTransactionBlocks({
          filter: {
            FromAddress: account.address,
          },
          options: {
            showInput: true,
            showEffects: true,
          },
          limit: PAGE_SIZE,
          cursor: loadMore ? cursor : null,
          order: "descending",
        });

        const parsed = response.data.map(parseTransaction);

        if (loadMore) {
          setTransactions((prev) => [...prev, ...parsed]);
        } else {
          setTransactions(parsed);
        }

        setHasMore(response.hasNextPage);
        setCursor(response.nextCursor || null);
      } catch (err) {
        console.error("Error fetching wallet transactions:", err);
        setError("Failed to fetch transactions. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [account?.address, suiClient, cursor]
  );

  const reset = useCallback(() => {
    setTransactions([]);
    setError(null);
    setHasMore(false);
    setCursor(null);
  }, []);

  return {
    transactions,
    isLoading,
    error,
    hasMore,
    cursor,
    fetchTransactions,
    reset,
  };
}

"use client";

import { useCallback } from "react";
import { useSuiClient } from "@mysten/dapp-kit";

interface CoinMetadata {
  decimals: number;
  symbol: string;
  name: string;
  iconUrl: string | null;
}

// Cache for coin metadata
const metadataCache = new Map<string, CoinMetadata>();

export function useCoinMetadata() {
  const suiClient = useSuiClient();

  /**
   * Fetches coin metadata from the blockchain
   */
  const getCoinMetadata = useCallback(
    async (coinType: string): Promise<CoinMetadata | null> => {
      // Check cache first
      if (metadataCache.has(coinType)) {
        return metadataCache.get(coinType)!;
      }

      try {
        const metadata = await suiClient.getCoinMetadata({ coinType });

        if (metadata) {
          const result: CoinMetadata = {
            decimals: metadata.decimals,
            symbol: metadata.symbol,
            name: metadata.name,
            iconUrl: metadata.iconUrl || null,
          };

          metadataCache.set(coinType, result);
          return result;
        }

        return null;
      } catch (error) {
        console.warn(`Failed to fetch metadata for ${coinType}:`, error);
        return null;
      }
    },
    [suiClient]
  );

  /**
   * Fetches metadata for multiple coin types in parallel
   */
  const getMultipleCoinMetadata = useCallback(
    async (coinTypes: string[]): Promise<Map<string, CoinMetadata>> => {
      const uniqueTypes = [...new Set(coinTypes.filter(Boolean))];

      const results = await Promise.all(
        uniqueTypes.map(async (coinType) => ({
          coinType,
          metadata: await getCoinMetadata(coinType),
        }))
      );

      const metadataMap = new Map<string, CoinMetadata>();
      results.forEach(({ coinType, metadata }) => {
        if (metadata) {
          metadataMap.set(coinType, metadata);
        }
      });

      return metadataMap;
    },
    [getCoinMetadata]
  );

  /**
   * Clears the metadata cache
   */
  const clearCache = useCallback(() => {
    metadataCache.clear();
  }, []);

  return {
    getCoinMetadata,
    getMultipleCoinMetadata,
    clearCache,
  };
}

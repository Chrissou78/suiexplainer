"use client";

import { useCallback } from "react";
import { useSuiClient } from "@mysten/dapp-kit";
import type { NameMap } from "@/types";

const nameCache = new Map<string, string | null>();

export function useSuiNSResolver() {
  const suiClient = useSuiClient();

  const resolveAddress = useCallback(
    async (address: string): Promise<string | null> => {
      if (nameCache.has(address)) {
        return nameCache.get(address) || null;
      }

      try {
        const response = (await suiClient.call("suix_resolveNameServiceNames", [
          address,
          null,
          1,
        ])) as { data?: string[] };

        const name = response?.data?.[0] || null;
        nameCache.set(address, name);
        return name;
      } catch (error) {
        console.warn(`Failed to resolve SuiNS for ${address}:`, error);
        nameCache.set(address, null);
        return null;
      }
    },
    [suiClient]
  );

  const resolveAddresses = useCallback(
    async (addresses: string[]): Promise<NameMap> => {
      const uniqueAddresses = [...new Set(addresses.filter(Boolean))];

      const results = await Promise.all(
        uniqueAddresses.map(async (addr) => ({
          address: addr,
          name: await resolveAddress(addr),
        }))
      );

      const nameMap: NameMap = new Map();
      results.forEach(({ address, name }) => {
        nameMap.set(address, name);
      });

      return nameMap;
    },
    [resolveAddress]
  );

  const clearCache = useCallback(() => {
    nameCache.clear();
  }, []);

  return {
    resolveAddress,
    resolveAddresses,
    clearCache,
  };
}

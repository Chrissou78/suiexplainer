// lib/suins-resolver.ts

import { SuiClient } from '@mysten/sui/client';

// Cache for resolved names (address -> name)
const nameCache = new Map<string, string | null>();

// Type for the RPC response
interface NameServiceResponse {
  data?: string[];
  nextCursor?: string | null;
  hasNextPage?: boolean;
}

/**
 * Resolves a Sui address to its SuiNS name (if one exists)
 * Uses suix_resolveNameServiceNames RPC method
 */
export async function resolveAddressToName(
  client: SuiClient,
  address: string
): Promise<string | null> {
  // Check cache first
  if (nameCache.has(address)) {
    return nameCache.get(address) || null;
  }

  try {
    // Call the RPC method to get names for this address
    const response = await client.call('suix_resolveNameServiceNames', [
      address,
      null, // cursor
      1,    // limit - we only need the primary name
    ]) as NameServiceResponse;

    const names = response?.data || [];
    const primaryName = names.length > 0 ? names[0] : null;

    // Cache the result
    nameCache.set(address, primaryName);

    return primaryName;
  } catch (error) {
    console.warn(`Failed to resolve SuiNS name for ${address}:`, error);
    nameCache.set(address, null);
    return null;
  }
}

/**
 * Resolves multiple addresses in parallel
 * Returns a map of address -> name (or null if no name)
 */
export async function resolveAddresses(
  client: SuiClient,
  addresses: string[]
): Promise<Map<string, string | null>> {
  const uniqueAddresses = [...new Set(addresses)];
  
  const results = await Promise.all(
    uniqueAddresses.map(async (addr) => ({
      address: addr,
      name: await resolveAddressToName(client, addr),
    }))
  );

  const nameMap = new Map<string, string | null>();
  results.forEach(({ address, name }) => {
    nameMap.set(address, name);
  });

  return nameMap;
}

/**
 * Formats an address with its SuiNS name if available
 * Returns: "alice.sui" or "0x1a2b...3c4d" (truncated)
 */
export function formatAddressWithName(
  address: string,
  nameMap: Map<string, string | null>
): string {
  const name = nameMap.get(address);
  if (name) {
    return name; // e.g., "alice.sui"
  }
  // Fallback to truncated address
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Clears the name cache (useful for testing or forced refresh)
 */
export function clearNameCache(): void {
  nameCache.clear();
}

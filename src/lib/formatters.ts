import { MIST_PER_SUI, KNOWN_PACKAGES } from "./constants";

export function truncateAddress(address: string, start = 6, end = 4): string {
  if (!address) return "";
  if (address.length <= start + end + 3) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

export function formatSUI(mist: string | number | bigint): string {
  try {
    const value = BigInt(mist);
    const sui = Number(value) / Number(MIST_PER_SUI);

    if (sui === 0) return "0";
    if (Math.abs(sui) < 0.000001) return sui.toExponential(2);
    if (Math.abs(sui) < 0.001) return sui.toFixed(6);
    if (Math.abs(sui) < 1) return sui.toFixed(4);
    if (Math.abs(sui) < 1000) return sui.toFixed(3);
    return sui.toLocaleString(undefined, { maximumFractionDigits: 2 });
  } catch {
    return "0";
  }
}

/**
 * Format token amount with proper decimals from metadata
 */
export function formatTokenAmount(
  amount: string | number | bigint,
  decimals: number
): string {
  try {
    const value = BigInt(amount);
    const absValue = value < 0n ? -value : value;
    const divisor = 10 ** decimals;
    const num = Number(absValue) / divisor;

    if (num === 0) return "0";
    
    // Dynamic precision based on value
    if (num < 0.000001) return num.toExponential(2);
    if (num < 0.0001) return num.toFixed(6);
    if (num < 0.01) return num.toFixed(4);
    if (num < 1) return num.toFixed(3);
    if (num < 1000) return num.toFixed(2);
    if (num < 1000000) return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
    
    // Large numbers: use K, M, B suffixes
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(2) + "B";
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(2) + "M";
    }
    
    return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  } catch {
    return "0";
  }
}

/**
 * Extract a fallback symbol from coin type if metadata is not available
 */
export function extractFallbackSymbol(coinType: string): string {
  // Check if it's SUI
  if (coinType.includes("::sui::SUI") || coinType === "0x2::sui::SUI") {
    return "SUI";
  }

  // Try to extract from type string
  // Format: 0xaddr::module::SYMBOL
  const parts = coinType.split("::");
  if (parts.length >= 3) {
    const lastPart = parts[parts.length - 1];
    // If it's just "COIN", try to get module name
    if (lastPart === "COIN") {
      const moduleName = parts[parts.length - 2];
      if (moduleName && moduleName !== "coin") {
        return moduleName.toUpperCase();
      }
    }
    // Check for common patterns
    if (lastPart.length <= 10 && lastPart !== "COIN") {
      return lastPart;
    }
  }

  // Try to find a readable name in the type
  const match = coinType.match(/::([A-Z][A-Z0-9_]{1,10})(?:>|$)/i);
  if (match) {
    return match[1].toUpperCase();
  }

  // Fallback: truncate
  return truncateAddress(coinType, 4, 4);
}

/**
 * Check if a coin type is an LP token
 */
export function isLPToken(coinType: string): boolean {
  const lpPatterns = [
    /LP</i,
    /LPToken/i,
    /liquidity/i,
    /pool.*token/i,
    /::lp::/i,
    /position/i,
    /::pool::/i,
    /PoolToken/i,
  ];
  return lpPatterns.some((pattern) => pattern.test(coinType));
}

export function formatTimestamp(timestampMs: string | number | null): string {
  if (!timestampMs) return "Unknown";
  try {
    const date = new Date(Number(timestampMs));
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Unknown";
  }
}

export function getPackageName(packageId: string): string {
  const normalized = packageId.toLowerCase();

  // Check exact match
  if (KNOWN_PACKAGES[normalized]) {
    return KNOWN_PACKAGES[normalized];
  }

  // Check if package starts with known address
  for (const [addr, name] of Object.entries(KNOWN_PACKAGES)) {
    if (normalized.startsWith(addr.slice(0, 20))) {
      return name;
    }
  }

  return truncateAddress(packageId);
}

export function simplifyObjectType(objectType: string): string {
  if (!objectType) return "Unknown";

  try {
    if (isLPToken(objectType)) {
      return "LP Token";
    }

    const parts = objectType.split("::");
    let simplified = parts.length >= 3 ? parts.slice(-1)[0] : objectType;
    simplified = simplified.replace(/<[^<>]*::([^<>]+)>/g, "<$1>");
    return simplified;
  } catch {
    return objectType;
  }
}

export function extractDigest(input: string): string {
  const trimmed = input.trim();

  const suiscanMatch = trimmed.match(/suiscan\.xyz\/\w+\/tx\/([A-Za-z0-9]+)/);
  if (suiscanMatch) return suiscanMatch[1];

  const explorerMatch = trimmed.match(/suiexplorer\.com\/txblock\/([A-Za-z0-9]+)/);
  if (explorerMatch) return explorerMatch[1];

  const suivisionMatch = trimmed.match(/suivision\.xyz\/txblock\/([A-Za-z0-9]+)/);
  if (suivisionMatch) return suivisionMatch[1];

  return trimmed;
}

export function isValidDigest(digest: string): boolean {
  if (!digest) return false;
  return /^[A-HJ-NP-Za-km-z1-9]{32,44}$/.test(digest);
}

export function formatAddressWithName(
  address: string,
  nameMap: Map<string, string | null>
): { display: string; hasName: boolean } {
  const name = nameMap.get(address);
  if (name) {
    return { display: name, hasName: true };
  }
  return { display: truncateAddress(address), hasName: false };
}

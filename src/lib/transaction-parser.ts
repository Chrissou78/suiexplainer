import type { SuiTransactionBlockResponse, BalanceChange } from "@mysten/sui/client";
import type {
  ParsedTransaction,
  MoveCallInfo,
  GasBreakdown,
  NameMap,
  EnhancedBalanceChange,
  DeFiOperation,
  CoinMetadataMap,
} from "@/types";
import {
  formatSUI,
  truncateAddress,
  formatAddressWithName,
  formatTokenAmount,
  extractFallbackSymbol,
  isLPToken,
  getPackageName,
} from "./formatters";
import { ACTION_ICONS, DEFI_PATTERNS } from "./constants";

/**
 * Extracts all addresses involved in a transaction
 */
export function extractAddresses(tx: SuiTransactionBlockResponse): string[] {
  const addresses = new Set<string>();

  const sender = tx.transaction?.data?.sender;
  if (sender) addresses.add(sender);

  tx.balanceChanges?.forEach((change) => {
    if (typeof change.owner === "object" && "AddressOwner" in change.owner) {
      addresses.add(change.owner.AddressOwner);
    }
  });

  tx.objectChanges?.forEach((change) => {
    if (change.type === "transferred" && "recipient" in change) {
      if (typeof change.recipient === "object" && "AddressOwner" in change.recipient) {
        addresses.add(change.recipient.AddressOwner);
      }
    }
  });

  return Array.from(addresses);
}

/**
 * Extracts all unique coin types from balance changes
 */
export function extractCoinTypes(tx: SuiTransactionBlockResponse): string[] {
  const coinTypes = new Set<string>();

  tx.balanceChanges?.forEach((change) => {
    if (change.coinType) {
      coinTypes.add(change.coinType);
    }
  });

  return Array.from(coinTypes);
}

/**
 * Extracts Move calls from transaction
 */
function extractMoveCalls(tx: SuiTransactionBlockResponse): MoveCallInfo[] {
  const calls: MoveCallInfo[] = [];
  const txData = tx.transaction?.data?.transaction;

  if (txData && "transactions" in txData && Array.isArray(txData.transactions)) {
    for (const t of txData.transactions) {
      if (t && typeof t === "object" && "MoveCall" in t && t.MoveCall) {
        const mc = t.MoveCall as {
          package: string;
          module: string;
          function: string;
          type_arguments?: string[];
          arguments?: string[];
        };
        calls.push({
          package: mc.package,
          module: mc.module,
          function: mc.function,
          typeArguments: mc.type_arguments || [],
          arguments: mc.arguments || [],
        });
      }
    }
  }

  return calls;
}

/**
 * Calculates gas breakdown
 */
function calculateGas(tx: SuiTransactionBlockResponse): GasBreakdown {
  const gasUsed = tx.effects?.gasUsed;

  if (!gasUsed) {
    return {
      computationCost: "0",
      storageCost: "0",
      storageRebate: "0",
      total: "0",
    };
  }

  const computation = BigInt(gasUsed.computationCost);
  const storage = BigInt(gasUsed.storageCost);
  const rebate = BigInt(gasUsed.storageRebate);
  const total = computation + storage - rebate;

  return {
    computationCost: formatSUI(computation),
    storageCost: formatSUI(storage),
    storageRebate: formatSUI(rebate),
    total: formatSUI(total),
  };
}

/**
 * Process balance changes into enhanced format with ACTUAL coin metadata
 */
function processBalanceChanges(
  balanceChanges: BalanceChange[],
  coinMetadataMap: CoinMetadataMap
): EnhancedBalanceChange[] {
  return balanceChanges.map((change) => {
    let ownerAddr = "";
    if (typeof change.owner === "object" && "AddressOwner" in change.owner) {
      ownerAddr = change.owner.AddressOwner;
    }

    const metadata = coinMetadataMap.get(change.coinType);

    const decimals = metadata?.decimals ?? 9;
    const symbol = metadata?.symbol ?? extractFallbackSymbol(change.coinType);
    const name = metadata?.name ?? symbol;
    const iconUrl = metadata?.iconUrl ?? null;

    const amount = BigInt(change.amount);
    const isPositive = amount > 0n;
    const absAmount = isPositive ? amount : -amount;

    return {
      owner: ownerAddr,
      coinType: change.coinType,
      coinSymbol: symbol,
      coinName: name,
      amount: change.amount,
      amountRaw: absAmount,
      amountFormatted: formatTokenAmount(absAmount.toString(), decimals),
      isPositive,
      decimals,
      iconUrl,
    };
  });
}

/**
 * Detect protocol from Move calls
 */
function detectProtocol(moveCalls: MoveCallInfo[]): string | null {
  // Known protocol package addresses (Cetus mainnet addresses)
  const KNOWN_PROTOCOL_PACKAGES: Record<string, string> = {
    // Cetus CLMM
    '0x1eabed72c53feb3805120a081dc15963c204dc8d091542592abaf7a35689b2fb': 'Cetus',
    '0x996c4d9480708fb8b92aa7acf819fb0497b5ec8e65ba06601cae2fb6db3312c3': 'Cetus',
    '0x3a5aa90ffa33d09100d7b6941ea1c0ffe6ab66e77062ddd26320c1b073aabb10': 'Cetus',
    '0x2eeaab737b37137b94bfa8f841f92e36a153641119da3571c0a6a2b60de7b2ce': 'Cetus',
    '0xc2e4e82a32df99c1136af1cd8f6fb60b66babcdc91654c96c6ba3cef3dbc3ec2': 'Cetus',
    '0xb2db7142fa83210a7d78d9c12ac49c043b3cbbd482224fea6e3da00aa5a5ae2d': 'Cetus',
    // Turbos
    '0x91bfbc386a41afcfd9b2533058d7e915a1d3829089cc268ff4333d54d6339ca1': 'Turbos Finance',
    // DeepBook
    '0x000000000000000000000000000000000000000000000000000000000000dee9': 'DeepBook',
    '0xdee9': 'DeepBook',
    // Scallop
    '0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf': 'Scallop',
    // Suilend
    '0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf': 'Suilend',
    // NAVI
    '0xd899cf7d2b5db716bd2cf55599fb0d5ee38a3061e7b6bb6eebf73fa5bc4c81ca': 'NAVI Protocol',
  };

  // Protocol name patterns (found in module names, type args, etc.)
  const PROTOCOL_PATTERNS: Record<string, string> = {
    'cetus': 'Cetus',
    'clmm': 'Cetus',  // Cetus uses CLMM (Concentrated Liquidity Market Maker)
    'turbos': 'Turbos Finance',
    'kriya': 'Kriya',
    'deepbook': 'DeepBook',
    'scallop': 'Scallop',
    'navi': 'NAVI Protocol',
    'aftermath': 'Aftermath Finance',
    'flowx': 'FlowX Finance',
    'bucket': 'Bucket Protocol',
    'bluefin': 'Bluefin',
    'haedal': 'Haedal',
    'alphafi': 'AlphaFi',
    'suilend': 'Suilend',
    'interest': 'Interest Protocol',
    'abex': 'ABEx Finance',
    'typus': 'Typus Finance',
    'suiswap': 'SuiSwap',
    'movepump': 'MovePump',
  };

  for (const call of moveCalls) {
    // 1. Check known package addresses first
    if (KNOWN_PROTOCOL_PACKAGES[call.package]) {
      return KNOWN_PROTOCOL_PACKAGES[call.package];
    }
    
    // Also check partial match for package address (first 20 chars)
    for (const [pkgAddr, protocol] of Object.entries(KNOWN_PROTOCOL_PACKAGES)) {
      if (call.package.startsWith(pkgAddr.slice(0, 20)) || 
          pkgAddr.startsWith(call.package.slice(0, 20))) {
        return protocol;
      }
    }

    // 2. Check getPackageName result
    const pkgName = getPackageName(call.package);
    if (pkgName !== truncateAddress(call.package)) {
      // Clean up the name - remove suffixes like "Pool", "Router", etc.
      const cleanName = pkgName
        .replace(/\s*(Pool|Router|Swap|LP|AMM|DEX|CLMM)$/i, '')
        .trim();
      if (cleanName && cleanName.length > 2) {
        return cleanName;
      }
    }

    // 3. Check module name for protocol patterns
    const moduleLower = call.module.toLowerCase();
    for (const [pattern, displayName] of Object.entries(PROTOCOL_PATTERNS)) {
      if (moduleLower.includes(pattern)) {
        return displayName;
      }
    }

    // 4. Check type arguments for protocol patterns
    for (const typeArg of call.typeArguments || []) {
      const typeArgLower = typeArg.toLowerCase();
      for (const [pattern, displayName] of Object.entries(PROTOCOL_PATTERNS)) {
        if (typeArgLower.includes(pattern)) {
          return displayName;
        }
      }
    }

    // 5. Check package address string for patterns
    const packageLower = call.package.toLowerCase();
    for (const [pattern, displayName] of Object.entries(PROTOCOL_PATTERNS)) {
      if (packageLower.includes(pattern)) {
        return displayName;
      }
    }
  }

  return null;
}



/**
 * Detect DeFi operation type from Move calls and balance changes
 */
function detectDeFiOperation(
  moveCalls: MoveCallInfo[],
  enhancedBalances: EnhancedBalanceChange[],
  sender: string
): DeFiOperation | null {
  let detectedType: string | null = null;
  let detectedDescription: string | null = null;
  const protocol = detectProtocol(moveCalls);

  // Check Move calls for DeFi patterns
  for (const call of moveCalls) {
    const funcLower = call.function.toLowerCase();
    const moduleLower = call.module.toLowerCase();

    for (const [pattern, info] of Object.entries(DEFI_PATTERNS)) {
      if (
        funcLower.includes(pattern) ||
        funcLower === pattern ||
        moduleLower.includes(pattern) ||
        `${moduleLower}_${funcLower}`.includes(pattern)
      ) {
        detectedType = info.type;
        detectedDescription = info.description;
        break;
      }
    }

    if (detectedType) break;
  }

  // Analyze balance changes
  const senderBalances = enhancedBalances.filter((b) => b.owner === sender);
  const tokensIn = senderBalances.filter((b) => b.isPositive);
  const tokensOut = senderBalances.filter((b) => !b.isPositive);

  // If not detected from Move calls, infer from balance changes
  if (!detectedType && senderBalances.length > 0) {
    const hasLPIn = tokensIn.some((t) => isLPToken(t.coinType));
    const hasLPOut = tokensOut.some((t) => isLPToken(t.coinType));

    if (hasLPOut && tokensIn.length >= 2) {
      detectedType = "liquidity_removal";
      detectedDescription = "Liquidity Removal";
    } else if (hasLPIn && tokensOut.length >= 2) {
      detectedType = "liquidity_add";
      detectedDescription = "Add Liquidity";
    } else if (tokensIn.length === 1 && tokensOut.length === 1 && !hasLPIn && !hasLPOut) {
      detectedType = "swap";
      detectedDescription = "Token Swap";
    } else if (tokensIn.length > 0 && tokensOut.length === 0) {
      detectedType = "receive";
      detectedDescription = "Receive";
    } else if (tokensOut.length > 0 && tokensIn.length === 0) {
      detectedType = "send";
      detectedDescription = "Send";
    }
  }

  if (!detectedType) return null;

  return {
    type: detectedType,
    description: detectedDescription || "DeFi Operation",
    protocol,
    tokensIn,
    tokensOut,
  };
}

/**
 * Determine the overall transaction type
 */
function determineTransactionType(
  tx: SuiTransactionBlockResponse,
  moveCalls: MoveCallInfo[],
  defiOp: DeFiOperation | null
): string {
  if (defiOp) {
    return defiOp.type;
  }

  const objectChanges = tx.objectChanges || [];

  if (objectChanges.some((c) => c.type === "published")) {
    return "publish";
  }

  const txData = tx.transaction?.data?.transaction;
  if (txData && "transactions" in txData && Array.isArray(txData.transactions)) {
    for (const t of txData.transactions) {
      if (t && typeof t === "object" && "Upgrade" in t) {
        return "upgrade";
      }
    }
  }

  if (moveCalls.length > 0) {
    const firstCall = moveCalls[0];
    const funcLower = firstCall.function.toLowerCase();
    const moduleLower = firstCall.module.toLowerCase();

    if (
      moduleLower === "pay" ||
      funcLower.includes("transfer") ||
      moduleLower === "transfer"
    ) {
      return "transfer";
    }

    if (
      moduleLower.includes("nft") ||
      funcLower.includes("mint") ||
      moduleLower.includes("kiosk")
    ) {
      if (funcLower.includes("mint")) return "nft_mint";
      if (funcLower.includes("buy") || funcLower.includes("purchase")) return "nft_buy";
      if (funcLower.includes("list")) return "nft_list";
      return "nft_transfer";
    }

    return "contract_call";
  }

  if (objectChanges.some((c) => c.type === "transferred")) {
    return "transfer";
  }

  return "unknown";
}

/**
 * Generates human-readable summary sentences with EXPLICIT from/to
 */
function generateSummaries(
  tx: SuiTransactionBlockResponse,
  nameMap: NameMap,
  enhancedBalances: EnhancedBalanceChange[],
  defiOp: DeFiOperation | null,
  sender: string,
  transactionType: string,
  protocol: string | null
): string[] {
  const summaries: string[] = [];

  // Helper to format address with name
  const fmtAddr = (addr: string, bold = true): string => {
    const { display, hasName } = formatAddressWithName(addr, nameMap);
    const formatted = hasName ? display : display;
    return bold ? `**${formatted}**` : formatted;
  };

  // Check if sender
  const isSender = (addr: string) => addr.toLowerCase() === sender.toLowerCase();

  // Status
  const status = tx.effects?.status?.status;
  if (status === "failure") {
    const error = tx.effects?.status?.error || "Unknown error";
    summaries.push(`${ACTION_ICONS.failure} Transaction failed: ${error}`);
    return summaries;
  }

  // Group balances by coin type to find transfers
  const balancesByCoin = new Map<string, EnhancedBalanceChange[]>();
  enhancedBalances.forEach((b) => {
    const key = b.coinType;
    if (!balancesByCoin.has(key)) {
      balancesByCoin.set(key, []);
    }
    balancesByCoin.get(key)!.push(b);
  });

  // Analyze each coin's flow
  if (defiOp) {
    // DeFi Operation - show protocol interaction
    const protocolName = protocol || "Protocol";

    // What the user sent TO the protocol
    defiOp.tokensOut.forEach((token) => {
      const tokenName = isLPToken(token.coinType) ? "LP Token" : token.coinSymbol;
      summaries.push(
        `📤 ${fmtAddr(sender)} sent **${token.amountFormatted} ${tokenName}** to **${protocolName}**`
      );
    });

    // What the user received FROM the protocol
    defiOp.tokensIn.forEach((token) => {
      const tokenName = isLPToken(token.coinType) ? "LP Token" : token.coinSymbol;
      summaries.push(
        `📥 ${fmtAddr(sender)} received **${token.amountFormatted} ${tokenName}** from **${protocolName}**`
      );
    });
  } else {
    // Non-DeFi: Analyze transfers between addresses
    balancesByCoin.forEach((balances, coinType) => {
      const outflows = balances.filter((b) => !b.isPositive);
      const inflows = balances.filter((b) => b.isPositive);

      // Match outflows to inflows for transfers
      outflows.forEach((outflow) => {
        const tokenName = isLPToken(coinType) ? "LP Token" : outflow.coinSymbol;

        // Find matching inflow (recipient)
        const matchingInflow = inflows.find(
          (inf) => inf.amountRaw === outflow.amountRaw || 
                   // Allow small differences for gas
                   (inf.amountRaw > outflow.amountRaw * 99n / 100n && 
                    inf.amountRaw < outflow.amountRaw * 101n / 100n)
        );

        if (matchingInflow && !isSender(matchingInflow.owner)) {
          // Direct transfer: sender -> recipient
          summaries.push(
            `📤 ${fmtAddr(outflow.owner)} sent **${outflow.amountFormatted} ${tokenName}** → ${fmtAddr(matchingInflow.owner)}`
          );
        } else if (isSender(outflow.owner)) {
          // Outflow from sender (to contract or unknown)
          summaries.push(
            `📤 ${fmtAddr(outflow.owner)} sent **${outflow.amountFormatted} ${tokenName}**`
          );
        }
      });

      // Show remaining inflows (not matched to outflows)
      inflows.forEach((inflow) => {
        const tokenName = isLPToken(coinType) ? "LP Token" : inflow.coinSymbol;
        const hasMatchingOutflow = outflows.some(
          (out) => out.amountRaw === inflow.amountRaw ||
                   (out.amountRaw > inflow.amountRaw * 99n / 100n && 
                    out.amountRaw < inflow.amountRaw * 101n / 100n)
        );

        // Only show if not already shown as part of a transfer
        if (!hasMatchingOutflow || isSender(inflow.owner)) {
          if (isSender(inflow.owner)) {
            summaries.push(
              `📥 ${fmtAddr(inflow.owner)} received **${inflow.amountFormatted} ${tokenName}**`
            );
          } else {
            // Find who sent it
            const senderOutflow = outflows.find((o) => isSender(o.owner));
            if (senderOutflow) {
              // Already shown above
            } else {
              summaries.push(
                `📥 ${fmtAddr(inflow.owner)} received **${inflow.amountFormatted} ${tokenName}**`
              );
            }
          }
        }
      });
    });
  }

  // Object changes for non-DeFi transactions
  if (!defiOp || transactionType === "publish" || transactionType === "nft_mint") {
    const objectChanges = tx.objectChanges || [];
    const created = objectChanges.filter((o) => o.type === "created");
    const published = objectChanges.filter((o) => o.type === "published");
    const transferred = objectChanges.filter((o) => o.type === "transferred");

    if (published.length > 0) {
      summaries.push(`📦 ${fmtAddr(sender)} published a new package`);
    }

    // Object transfers
    transferred.forEach((change) => {
      if ("recipient" in change && "objectType" in change) {
        let recipientAddr = "";
        if (typeof change.recipient === "object" && "AddressOwner" in change.recipient) {
          recipientAddr = change.recipient.AddressOwner;
        }
        if (recipientAddr && !isSender(recipientAddr)) {
          const objType = String(change.objectType).split("::").pop() || "Object";
          summaries.push(
            `🔄 ${fmtAddr(sender)} transferred **${objType}** → ${fmtAddr(recipientAddr)}`
          );
        }
      }
    });

    if (created.length > 0 && transactionType !== "liquidity_add" && summaries.length === 0) {
      summaries.push(
        `📦 ${created.length} object${created.length > 1 ? "s" : ""} created`
      );
    }
  }

  // If no summaries yet, add a generic one
  if (summaries.length === 0) {
    summaries.push(`✅ Transaction completed successfully`);
  }

  // Gas (always at the end)
  const gas = calculateGas(tx);
  summaries.push(`⛽ ${fmtAddr(sender, false)} paid **${gas.total} SUI** for gas`);

  return summaries;
}

/**
 * Main parser function
 */
export function parseTransaction(
  tx: SuiTransactionBlockResponse,
  nameMap: NameMap,
  coinMetadataMap: CoinMetadataMap
): ParsedTransaction {
  const sender = tx.transaction?.data?.sender || "";
  const senderName = nameMap.get(sender) || null;

  const status = tx.effects?.status?.status === "success" ? "success" : "failure";
  const errorMessage = status === "failure" ? (tx.effects?.status?.error || "Unknown error") : null;

  const moveCalls = extractMoveCalls(tx);
  const balanceChanges = tx.balanceChanges || [];
  const enhancedBalanceChanges = processBalanceChanges(balanceChanges, coinMetadataMap);

  const defiOperation = detectDeFiOperation(moveCalls, enhancedBalanceChanges, sender);
  const transactionType = determineTransactionType(tx, moveCalls, defiOperation);
  const protocol = detectProtocol(moveCalls);


  console.log('=== DEBUG PROTOCOL DETECTION ===');
console.log('Move Calls:', moveCalls);
console.log('Detected Protocol:', protocol);
if (defiOperation) {
  console.log('DeFi Operation Type:', defiOperation.type);
  console.log('DeFi Operation Protocol:', defiOperation.protocol);
  console.log('DeFi Operation Description:', defiOperation.description);
  console.log('Tokens In:', defiOperation.tokensIn.map(t => ({ symbol: t.coinSymbol, amount: t.amountFormatted })));
  console.log('Tokens Out:', defiOperation.tokensOut.map(t => ({ symbol: t.coinSymbol, amount: t.amountFormatted })));
}
console.log('================================');
  return {
    digest: tx.digest,
    timestampMs: tx.timestampMs || null,
    checkpoint: tx.checkpoint || null,
    sender,
    senderName,
    status,
    errorMessage,
    gas: calculateGas(tx),
    objectChanges: tx.objectChanges || [],
    balanceChanges,
    enhancedBalanceChanges,
    moveCalls,
    summaries: generateSummaries(
      tx,
      nameMap,
      enhancedBalanceChanges,
      defiOperation,
      sender,
      transactionType,
      protocol
    ),
    involvedAddresses: extractAddresses(tx),
    defiOperation,
    transactionType,
    protocol,
  };
}
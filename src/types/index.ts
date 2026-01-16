import type { SuiObjectChange, BalanceChange } from "@mysten/sui/client";

export type NetworkType = "mainnet" | "testnet" | "devnet";

export type TransactionStatus = "success" | "failure";

export interface GasBreakdown {
  computationCost: string;
  storageCost: string;
  storageRebate: string;
  total: string;
}

export interface MoveCallInfo {
  package: string;
  module: string;
  function: string;
  typeArguments: string[];
  arguments: string[];
}

// Coin metadata from blockchain
export interface CoinMetadata {
  decimals: number;
  symbol: string;
  name: string;
  iconUrl: string | null;
}

export type CoinMetadataMap = Map<string, CoinMetadata>;

// Enhanced balance change with token info
export interface EnhancedBalanceChange {
  owner: string;
  coinType: string;
  coinSymbol: string;
  coinName: string;
  amount: string;
  amountRaw: bigint;
  amountFormatted: string;
  isPositive: boolean;
  decimals: number;
  iconUrl: string | null;
}

// Detected DeFi operation
export interface DeFiOperation {
  type: string;
  description: string;
  protocol: string | null;
  tokensIn: EnhancedBalanceChange[];
  tokensOut: EnhancedBalanceChange[];
}

export interface ParsedTransaction {
  digest: string;
  timestampMs: string | null;
  checkpoint: string | null;
  sender: string;
  senderName: string | null;
  status: TransactionStatus;
  errorMessage: string | null;
  gas: GasBreakdown;
  objectChanges: SuiObjectChange[];
  balanceChanges: BalanceChange[];
  enhancedBalanceChanges: EnhancedBalanceChange[];
  moveCalls: MoveCallInfo[];
  summaries: string[];
  involvedAddresses: string[];
  defiOperation: DeFiOperation | null;
  transactionType: string;
  protocol: string | null; // e.g., "Cetus", "Turbos"
}

export type NameMap = Map<string, string | null>;

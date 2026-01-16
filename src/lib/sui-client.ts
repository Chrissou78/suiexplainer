import { SuiClient, getFullnodeUrl } from "@mysten/sui/client";

export type NetworkType = "mainnet" | "testnet" | "devnet";

const clients: Map<NetworkType, SuiClient> = new Map();

export function getSuiClient(network: NetworkType = "mainnet"): SuiClient {
  let client = clients.get(network);
  
  if (!client) {
    client = new SuiClient({ url: getFullnodeUrl(network) });
    clients.set(network, client);
  }
  
  return client;
}

export function getExplorerUrl(network: NetworkType, digest: string): string {
  const baseUrls: Record<NetworkType, string> = {
    mainnet: "https://suiscan.xyz/mainnet",
    testnet: "https://suiscan.xyz/testnet",
    devnet: "https://suiscan.xyz/devnet",
  };
  
  return `${baseUrls[network]}/tx/${digest}`;
}

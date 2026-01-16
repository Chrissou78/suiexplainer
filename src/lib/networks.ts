import { getFullnodeUrl } from '@mysten/sui/client';
import type { NetworkType } from '@/types';

export interface NetworkConfig {
  name: string;
  url: string;
  explorerUrl: string;
}

export const NETWORKS: Record<NetworkType, NetworkConfig> = {
  mainnet: {
    name: 'Mainnet',
    url: getFullnodeUrl('mainnet'),
    explorerUrl: 'https://suiscan.xyz/mainnet',
  },
  testnet: {
    name: 'Testnet',
    url: getFullnodeUrl('testnet'),
    explorerUrl: 'https://suiscan.xyz/testnet',
  },
  devnet: {
    name: 'Devnet',
    url: getFullnodeUrl('devnet'),
    explorerUrl: 'https://suiscan.xyz/devnet',
  },
};

export const DEFAULT_NETWORK: NetworkType = 'mainnet';

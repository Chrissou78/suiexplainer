export const MIST_PER_SUI = 1_000_000_000n;

// Well-known packages
export const KNOWN_PACKAGES: Record<string, string> = {
  "0x0000000000000000000000000000000000000000000000000000000000000001": "Move Stdlib",
  "0x0000000000000000000000000000000000000000000000000000000000000002": "Sui Framework",
  "0x0000000000000000000000000000000000000000000000000000000000000003": "Sui System",
  "0x000000000000000000000000000000000000000000000000000000000000dee9": "DeepBook",
  // Popular DeFi protocols
  "0xa0eba10b173538c8fecca1dff298e488402cc9ff374f8a12ca7758eebe830b66": "Cetus",
  "0x1eabed72c53feb3805120a081dc15963c204dc8d091542592abaf7a35689b2fb": "Cetus CLMM",
  "0x91bfbc386a41afcfd9b2533058d7e915a1d3829089cc268ff4333d54d6339ca1": "Turbos",
  "0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf": "Kriya",
  "0x2c68443db9e8c813b194010c11040a3ce59f47e4eb97a2ec805371505dad7459": "FlowX",
  "0x3492c874c1e3b3e2984e8c41b589e642d4d0a5d6459e5a9cfc2d52fd7c89c267": "Aftermath",
  "0xb24b6789e088b876afabca733bed2299fbc9e2d6369be4d1acfa17d8145454d9": "Scallop",
  "0xc57508ee0d4595571cc2c96ef3d79f937e2f4b7d5f8e4e7a0e7e0e9f8f8f8f8f": "NAVI",
  "0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf": "wUSDC",
  "0x6864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b": "Cetus Router",
  "0x996c4d9480708fb8b92aa7acf819fb0497b5ec8e65ba06601cae2fb6db3312c3": "Turbos Router",
};

// Well-known DeFi function patterns for detection
export const DEFI_PATTERNS: Record<string, { type: string; description: string }> = {
  // Liquidity
  "remove_liquidity": { type: "liquidity_removal", description: "Liquidity Removal" },
  "add_liquidity": { type: "liquidity_add", description: "Add Liquidity" },
  "collect_liquidity": { type: "liquidity_removal", description: "Collect Liquidity" },
  "decrease_liquidity": { type: "liquidity_removal", description: "Decrease Liquidity" },
  "increase_liquidity": { type: "liquidity_add", description: "Increase Liquidity" },
  "open_position": { type: "liquidity_add", description: "Open LP Position" },
  "close_position": { type: "liquidity_removal", description: "Close LP Position" },
  
  // Swaps
  "swap": { type: "swap", description: "Token Swap" },
  "swap_exact": { type: "swap", description: "Token Swap" },
  "swap_a_b": { type: "swap", description: "Token Swap" },
  "swap_b_a": { type: "swap", description: "Token Swap" },
  "flash_swap": { type: "flash_swap", description: "Flash Swap" },
  "router_swap": { type: "swap", description: "Token Swap" },
  
  // Staking
  "stake": { type: "stake", description: "Stake Tokens" },
  "unstake": { type: "unstake", description: "Unstake Tokens" },
  "request_withdraw": { type: "unstake", description: "Unstake Request" },
  
  // Rewards/Fees
  "collect_fee": { type: "fee_collection", description: "Collect Fees" },
  "collect_reward": { type: "reward_collection", description: "Collect Rewards" },
  "claim": { type: "claim", description: "Claim Rewards" },
  "harvest": { type: "claim", description: "Harvest Rewards" },
  
  // Lending
  "deposit": { type: "deposit", description: "Deposit" },
  "withdraw": { type: "withdraw", description: "Withdraw" },
  "borrow": { type: "borrow", description: "Borrow" },
  "repay": { type: "repay", description: "Repay Loan" },
  "liquidate": { type: "liquidation", description: "Liquidation" },
  
  // Minting/Burning
  "mint": { type: "mint", description: "Mint Tokens" },
  "burn": { type: "burn", description: "Burn Tokens" },
  
  // NFT
  "mint_nft": { type: "nft_mint", description: "Mint NFT" },
  "transfer_nft": { type: "nft_transfer", description: "Transfer NFT" },
  "list": { type: "nft_list", description: "List NFT" },
  "delist": { type: "nft_delist", description: "Delist NFT" },
  "buy": { type: "nft_buy", description: "Buy NFT" },
  "accept_offer": { type: "nft_sell", description: "Sell NFT" },
};

// Transaction type display configuration
export const TRANSACTION_TYPES: Record<string, { 
  label: string; 
  icon: string; 
  color: string;
  bgColor: string;
}> = {
  // DeFi
  liquidity_removal: { 
    label: "Liquidity Removal", 
    icon: "💧", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/20 border-purple-500/30"
  },
  liquidity_add: { 
    label: "Add Liquidity", 
    icon: "💧", 
    color: "text-purple-400",
    bgColor: "bg-purple-500/20 border-purple-500/30"
  },
  swap: { 
    label: "Token Swap", 
    icon: "🔀", 
    color: "text-blue-400",
    bgColor: "bg-blue-500/20 border-blue-500/30"
  },
  flash_swap: { 
    label: "Flash Swap", 
    icon: "⚡", 
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20 border-yellow-500/30"
  },
  
  // Staking
  stake: { 
    label: "Stake", 
    icon: "🥩", 
    color: "text-orange-400",
    bgColor: "bg-orange-500/20 border-orange-500/30"
  },
  unstake: { 
    label: "Unstake", 
    icon: "🥩", 
    color: "text-orange-400",
    bgColor: "bg-orange-500/20 border-orange-500/30"
  },
  
  // Rewards
  claim: { 
    label: "Claim Rewards", 
    icon: "🎁", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30"
  },
  fee_collection: { 
    label: "Collect Fees", 
    icon: "💵", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30"
  },
  reward_collection: { 
    label: "Collect Rewards", 
    icon: "🎁", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30"
  },
  
  // Lending
  deposit: { 
    label: "Deposit", 
    icon: "📥", 
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/20 border-cyan-500/30"
  },
  withdraw: { 
    label: "Withdraw", 
    icon: "📤", 
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/20 border-cyan-500/30"
  },
  borrow: { 
    label: "Borrow", 
    icon: "🏦", 
    color: "text-red-400",
    bgColor: "bg-red-500/20 border-red-500/30"
  },
  repay: { 
    label: "Repay Loan", 
    icon: "💳", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30"
  },
  liquidation: { 
    label: "Liquidation", 
    icon: "⚠️", 
    color: "text-red-400",
    bgColor: "bg-red-500/20 border-red-500/30"
  },
  
  // Tokens
  mint: { 
    label: "Mint", 
    icon: "🏭", 
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20 border-emerald-500/30"
  },
  burn: { 
    label: "Burn", 
    icon: "🔥", 
    color: "text-orange-400",
    bgColor: "bg-orange-500/20 border-orange-500/30"
  },
  
  // Transfers
  transfer: { 
    label: "Transfer", 
    icon: "↗️", 
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/20 border-cyan-500/30"
  },
  send: { 
    label: "Send", 
    icon: "📤", 
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/20 border-cyan-500/30"
  },
  receive: { 
    label: "Receive", 
    icon: "📥", 
    color: "text-green-400",
    bgColor: "bg-green-500/20 border-green-500/30"
  },
  
  // NFT
  nft_mint: { 
    label: "Mint NFT", 
    icon: "🖼️", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  nft_transfer: { 
    label: "Transfer NFT", 
    icon: "🖼️", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  nft_buy: { 
    label: "Buy NFT", 
    icon: "🛒", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  nft_sell: { 
    label: "Sell NFT", 
    icon: "💰", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  nft_list: { 
    label: "List NFT", 
    icon: "📋", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  nft_delist: { 
    label: "Delist NFT", 
    icon: "❌", 
    color: "text-pink-400",
    bgColor: "bg-pink-500/20 border-pink-500/30"
  },
  
  // System
  publish: { 
    label: "Publish Package", 
    icon: "📦", 
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/20 border-indigo-500/30"
  },
  upgrade: { 
    label: "Upgrade Package", 
    icon: "⬆️", 
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/20 border-indigo-500/30"
  },
  contract_call: { 
    label: "Contract Call", 
    icon: "📝", 
    color: "text-slate-400",
    bgColor: "bg-slate-500/20 border-slate-500/30"
  },
  
  // Default
  unknown: { 
    label: "Transaction", 
    icon: "📋", 
    color: "text-slate-400",
    bgColor: "bg-slate-500/20 border-slate-500/30"
  },
};

// Action icons (for summaries)
export const ACTION_ICONS: Record<string, string> = {
  success: "✅",
  failure: "❌",
  created: "📦",
  mutated: "✏️",
  transferred: "🔄",
  deleted: "🗑️",
  wrapped: "📥",
  published: "📤",
  received: "💰",
  sent: "💸",
  moveCall: "📞",
  splitCoins: "✂️",
  mergeCoins: "🔗",
  transferObjects: "↗️",
  gas: "⛽",
  // DeFi specific
  liquidity_removal: "💧",
  liquidity_add: "💧",
  swap: "🔀",
  flash_swap: "⚡",
  stake: "🥩",
  unstake: "🥩",
  claim: "🎁",
  fee_collection: "💵",
  reward_collection: "🎁",
  mint: "🏭",
  burn: "🔥",
  deposit: "📥",
  withdraw: "📤",
  lp_token: "🎫",
  token_in: "➡️",
  token_out: "⬅️",
};

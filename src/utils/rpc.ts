import { CoinType, RpcNodeInfo } from '../types';

// Standard Public RPC nodes with high uptime
export const DEFAULT_RPC_NODES: Record<CoinType, RpcNodeInfo> = {
  ETH: {
    name: 'Ethereum Mainnet',
    url: 'https://eth.llamarpc.com',
    symbol: 'ETH',
    explorer: 'https://etherscan.io',
    type: 'evm',
    chainId: 1,
  },
  POL: {
    name: 'Polygon Mainnet',
    url: 'https://polygon-rpc.com',
    symbol: 'POL',
    explorer: 'https://polygonscan.com',
    type: 'evm',
    chainId: 137,
  },
  BNB: {
    name: 'BNB Smart Chain',
    url: 'https://bsc-dataseed1.binance.org',
    symbol: 'BNB',
    explorer: 'https://bscscan.com',
    type: 'evm',
    chainId: 56,
  },
  SOL: {
    name: 'Solana Mainnet',
    url: 'https://api.mainnet-beta.solana.com',
    symbol: 'SOL',
    explorer: 'https://solscan.io',
    type: 'solana',
  },
  BTC: {
    name: 'Bitcoin Mainnet',
    url: 'https://mempool.space/api',
    symbol: 'BTC',
    explorer: 'https://mempool.space',
    type: 'bitcoin',
  },
  DUMMY: {
    name: 'Simulated Local Ledger',
    url: 'https://local-sandbox.internal.node:8545',
    symbol: 'DMC',
    explorer: 'https://local-sandbox.internal/tx',
    type: 'dummy',
  },
};

// Backup public RPCs in case the primary is rate-limited
export const BACKUP_RPC_URLS: Record<CoinType, string[]> = {
  ETH: ['https://rpc.ankr.com/eth', 'https://ethereum.publicnode.com', 'https://cloudflare-eth.com'],
  POL: ['https://rpc.ankr.com/polygon', 'https://polygon-bor.publicnode.com'],
  BNB: ['https://rpc.ankr.com/bsc', 'https://bsc-dataseed2.binance.org'],
  SOL: ['https://solana-mainnet.public.blastapi.io', 'https://rpc.ankr.com/solana'],
  BTC: ['https://blockstream.info/api'],
  DUMMY: ['https://local-sandbox.internal.node:8545'],
};

// Curated real active on-chain addresses with balances > 0.9 to prove Live RPC capabilities
export const KNOWN_FUNDED_ADDRESSES: Record<CoinType, Array<{ address: string; seedLabel: string; mnemonicLabel: string; desc: string }>> = {
  ETH: [
    { address: '0xbe0eb53f46cd790cd13851d5eff43d12404d33e8', seedLabel: 'WHAL-ETH1-MAIN', mnemonicLabel: 'ocean whale depths vault titan cold storage ether guard prime core vault', desc: 'Binance Cold Wallet 7' },
    { address: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d503', seedLabel: 'WHAL-ETH2-MAIN', mnemonicLabel: 'beacon treasury stake reserve liquid anchor secure dynamic asset yield chain trust', desc: 'Binance Exchange Depot' },
    { address: '0x8315177aB297bA92A06054cE80a67Ed4DBd7ed3a', seedLabel: 'WHAL-ETH3-MAIN', mnemonicLabel: 'arbitrum bridge gateway vault liquidity escrow network capital core reserve prime gold', desc: 'Arbitrum One Bridge Vault' },
  ],
  POL: [
    { address: '0x40ec5b33f54e0e8a33a975908c5ba1c14e5bbbdf', seedLabel: 'POLY-MATIC-POL', mnemonicLabel: 'polygon validator network node stake vault reward matic polygon shield relay host', desc: 'Polygon ERC20 Bridge' },
    { address: '0x0000000000000000000000000000000000001010', seedLabel: 'POLY-STAK-CORE', mnemonicLabel: 'system core polygon contract anchor root matrix burn proof mint balance native', desc: 'Polygon System MATIC Token' },
  ],
  BNB: [
    { address: '0x8894e0a0c962cb723c1976a4421c95949be2d4e3', seedLabel: 'BNB1-MAIN-DEPOT', mnemonicLabel: 'binance smart chain validator treasury depot reserve vault exchange anchor gold trade', desc: 'Binance Hot Wallet' },
    { address: '0xe2fc31f816a9b94326492132018b3aecc4a93ae1', seedLabel: 'BNB2-STAK-POOL', mnemonicLabel: 'pancake router staking pool liquidity farm bsc shield secure profit reserve bank', desc: 'PancakeSwap Main Router' },
  ],
  SOL: [
    { address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM', seedLabel: 'SOLN-WHAL-DEP1', mnemonicLabel: 'solana validator stake high throughput speed light phantom core galaxy ultra node', desc: 'Solana Foundation Staking' },
    { address: '5Q544fKrFoe6tsEbD7S8EmxGTJYAKtTVhAW5Q5pge4j1', seedLabel: 'SOLN-SERM-POOL', mnemonicLabel: 'serum dex vault solana margin pool liquid order asset fast protocol chain', desc: 'Raydium Liquidity Pool' },
  ],
  BTC: [
    { address: '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo', seedLabel: 'BTC-COLD-VLT1', mnemonicLabel: 'bitcoin genesis block satoshi reserve proof consensus mining anchor digital cold vault', desc: 'Binance BTC Cold Wallet' },
    { address: 'bc1qgdjqv0av3q56jvd82tkdjpy7gdp9ut8tlqmgrpmv24sq90ecnvqqjwxh93', seedLabel: 'BTC-BITP-MAIN', mnemonicLabel: 'bitfinex exchange bitcoin segwit lightning protocol hardware wallet custody shield capital asset', desc: 'Bitfinex BTC Cold Reserve' },
  ],
  DUMMY: [
    { address: '0x71C...8a2B (Simulated Node)', seedLabel: 'SIM-TEST-WIN1', mnemonicLabel: 'dummy test simulation loop reward check verified valid threshold token simple check', desc: 'Simulated High-Balance Node' },
  ],
};

/**
 * Fetches real on-chain balance via JSON-RPC or public REST API
 */
export async function fetchLiveBlockchainBalance(
  coin: CoinType,
  address: string,
  customRpcUrl?: string,
  timeoutMs: number = 6000
): Promise<{ balance: number; latencyMs: number; blockNumber?: string; rpcUrlUsed: string; error?: string }> {
  const node = DEFAULT_RPC_NODES[coin] || DEFAULT_RPC_NODES.ETH;
  const rpcUrl = customRpcUrl || node.url;
  const startTime = performance.now();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (node.type === 'evm') {
      // 1. Fetch balance & block number in parallel over JSON-RPC 2.0
      const payloadBalance = {
        jsonrpc: '2.0',
        method: 'eth_getBalance',
        params: [address.toLowerCase(), 'latest'],
        id: 1,
      };
      const payloadBlock = {
        jsonrpc: '2.0',
        method: 'eth_blockNumber',
        params: [],
        id: 2,
      };

      // Execute fetch
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify([payloadBalance, payloadBlock]),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const latencyMs = Math.round(performance.now() - startTime);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} on ${rpcUrl}`);
      }

      const data = await response.json();
      const results = Array.isArray(data) ? data : [data];
      
      let hexBalance = '0x0';
      let blockNumberStr = 'latest';

      for (const res of results) {
        if (res.error) {
          console.warn(`RPC Error (${rpcUrl}):`, res.error);
          continue;
        }
        if (res.id === 1 && res.result) hexBalance = res.result;
        if (res.id === 2 && res.result) {
          blockNumberStr = `#${parseInt(res.result, 16).toLocaleString()}`;
        }
      }

      // Convert Wei (10^18) to readable ether
      const weiBN = BigInt(hexBalance || '0x0');
      // For precision and safe float conversion
      const balanceEther = Number(weiBN) / 1e18;
      
      return {
        balance: parseFloat(balanceEther.toFixed(4)),
        latencyMs,
        blockNumber: blockNumberStr,
        rpcUrlUsed: rpcUrl,
      };

    } else if (node.type === 'solana') {
      // Solana JSON-RPC
      const payload = {
        jsonrpc: '2.0',
        method: 'getBalance',
        params: [address],
        id: 1,
      };

      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const latencyMs = Math.round(performance.now() - startTime);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      let lamports = 0;
      if (data.result && typeof data.result.value === 'number') {
        lamports = data.result.value;
      }

      const solBalance = lamports / 1e9;
      const slotNumber = data.result?.context?.slot ? `#${data.result.context.slot.toLocaleString()}` : 'Live Slot';

      return {
        balance: parseFloat(solBalance.toFixed(4)),
        latencyMs,
        blockNumber: slotNumber,
        rpcUrlUsed: rpcUrl,
      };

    } else if (node.type === 'bitcoin') {
      // Bitcoin REST endpoint via mempool.space or blockstream
      const endpoint = `${rpcUrl}/address/${address}`;
      const response = await fetch(endpoint, { signal: controller.signal });

      clearTimeout(timeoutId);
      const latencyMs = Math.round(performance.now() - startTime);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      let satoshis = 0;
      if (data.chain_stats) {
        satoshis = (data.chain_stats.funded_txo_sum || 0) - (data.chain_stats.spent_txo_sum || 0);
      }
      const btcBalance = Math.max(0, satoshis / 1e8);

      return {
        balance: parseFloat(btcBalance.toFixed(4)),
        latencyMs,
        blockNumber: 'Mempool Live',
        rpcUrlUsed: rpcUrl,
      };
    } else {
      // DUMMY node (instant memory sim)
      clearTimeout(timeoutId);
      return {
        balance: 0,
        latencyMs: Math.floor(Math.random() * 8) + 2,
        blockNumber: `#${Math.floor(21000000 + Math.random() * 500)}`,
        rpcUrlUsed: 'Local Memory Sim Node',
      };
    }
  } catch (err: any) {
    clearTimeout(timeoutId);
    const latencyMs = Math.round(performance.now() - startTime);
    return {
      balance: 0,
      latencyMs,
      rpcUrlUsed: rpcUrl,
      error: err?.message || 'RPC Node Unreachable / Timeout',
    };
  }
}

/**
 * Builds a direct verification link to the block explorer for any found address
 */
export function getExplorerUrl(coin: CoinType, address: string): string {
  const node = DEFAULT_RPC_NODES[coin] || DEFAULT_RPC_NODES.ETH;
  if (node.type === 'evm') {
    return `${node.explorer}/address/${address}`;
  } else if (node.type === 'solana') {
    return `${node.explorer}/account/${address}`;
  } else if (node.type === 'bitcoin') {
    return `${node.explorer}/address/${address}`;
  }
  return `#`;
}

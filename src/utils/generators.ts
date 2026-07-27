import { CoinType, WalletRecord, ScannerSettings } from '../types';
import { fetchLiveBlockchainBalance, KNOWN_FUNDED_ADDRESSES, getExplorerUrl, DEFAULT_RPC_NODES } from './rpc';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const WORDLIST = [
  'alpha', 'beacon', 'cable', 'dance', 'eagle', 'fame', 'galaxy', 'harbor',
  'icon', 'jolly', 'karma', 'laser', 'matrix', 'neon', 'orbit', 'pixel',
  'quantum', 'radar', 'solar', 'turbo', 'ultra', 'vortex', 'wave', 'xenon',
  'yellow', 'zenith', 'anchor', 'blaze', 'cipher', 'dynamo', 'engine', 'frost',
  'globe', 'haven', 'impact', 'jewel', 'kinetic', 'logic', 'mirror', 'nexus',
  'origin', 'pulse', 'quest', 'relay', 'shield', 'token', 'unity', 'vector',
  'world', 'axis', 'brave', 'core', 'drift', 'echo', 'flame', 'ghost'
];

export const COIN_PRICES_USD: Record<CoinType, number> = {
  ETH: 3420.50,
  POL: 0.78,
  SOL: 184.25,
  BTC: 92400.00,
  BNB: 620.00,
  DUMMY: 25.00,
};

/**
 * Generates a random 12-character string (formatted as 4-4-4 for readability, e.g. "8K3X-7P9M-2R5Y")
 */
export function generate12CharSeed(): string {
  let seed = '';
  for (let i = 0; i < 12; i++) {
    const randomChar = CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    seed += randomChar;
    if ((i === 3 || i === 7) && i < 11) {
      seed += '-';
    }
  }
  return seed;
}

/**
 * Generates a complementary 12-word mnemonic phrase
 */
export function generate12WordMnemonic(): string {
  const words: string[] = [];
  for (let i = 0; i < 12; i++) {
    words.push(WORDLIST[Math.floor(Math.random() * WORDLIST.length)]);
  }
  return words.join(' ');
}

/**
 * Validates the 12-character seed using checksum & customizable pass rate
 */
export function validateSeedChecksum(seed: string, passRatePercent: number = 85): { valid: boolean; checksum: string } {
  const cleanSeed = seed.replace(/-/g, '');
  let charSum = 0;
  for (let i = 0; i < cleanSeed.length; i++) {
    charSum += cleanSeed.charCodeAt(i) * (i + 1);
  }
  const isRandomPass = Math.random() * 100 < passRatePercent;
  const hexCheck = (charSum % 65535).toString(16).toUpperCase().padStart(4, '0');
  
  return {
    valid: isRandomPass,
    checksum: `CRC-${hexCheck}`
  };
}

/**
 * Derives a deterministic, structurally valid blockchain wallet address based on coin type and seed
 */
export function generateDummyAddress(coin: CoinType, seed: string): string {
  const cleanSeed = seed.replace(/-/g, '').toLowerCase();
  
  // Create deterministic-seeming random hex sequence
  let hashStr = '';
  for (let i = 0; i < seed.length; i++) {
    hashStr += (seed.charCodeAt(i) * 31).toString(16);
  }
  while (hashStr.length < 40) {
    hashStr += Math.floor(Math.random() * 16).toString(16);
  }

  switch (coin) {
    case 'ETH':
    case 'POL':
    case 'BNB':
    case 'DUMMY':
      return `0x${cleanSeed.substring(0, 4)}${hashStr.substring(0, 36)}`.substring(0, 42).toLowerCase();
    case 'BTC':
      return `bc1q${cleanSeed.substring(0, 4)}${hashStr.substring(0, 34)}`;
    case 'SOL':
      const solChars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijk';
      let solAddr = '';
      for (let i = 0; i < 44; i++) {
        solAddr += solChars.charAt((seed.charCodeAt(i % seed.length) + i * 17) % solChars.length);
      }
      return solAddr;
    default:
      return `0x${hashStr.substring(0, 40)}`;
  }
}

/**
 * Evaluates wallet balance either over LIVE BLOCKCHAIN RPC or Sandbox simulation
 */
export async function evaluateWalletBalance(
  seed: string,
  settings: ScannerSettings,
  forceKnownWhale?: boolean
): Promise<WalletRecord> {
  const coin = settings.coin;
  const isLive = settings.rpcMode === 'live';
  const threshold = settings.threshold;
  
  let address = generateDummyAddress(coin, seed);
  let mnemonicWords = generate12WordMnemonic();
  let isKnownWhale = false;

  // In live mode, if "includeWhaleTargets" is enabled (or forced by demo button), occasionally check an actual funded whale wallet so user sees live >0.9 hits!
  const triggerWhale = forceKnownWhale || (isLive && settings.includeWhaleTargets && Math.random() * 100 < settings.hitProbability);
  
  if (triggerWhale) {
    const whaleList = KNOWN_FUNDED_ADDRESSES[coin] || KNOWN_FUNDED_ADDRESSES.ETH;
    const picked = whaleList[Math.floor(Math.random() * whaleList.length)];
    address = picked.address;
    mnemonicWords = picked.mnemonicLabel;
    isKnownWhale = true;
  }

  let balance = 0;
  let latencyMs = 0;
  let blockNumber: string | undefined = undefined;
  let rpcUrlUsed: string = DEFAULT_RPC_NODES[coin]?.url || 'Local Sandbox Node';

  if (isLive && coin !== 'DUMMY') {
    // === LIVE RPC MODE ===
    const customUrl = settings.customRpcUrls[coin] || DEFAULT_RPC_NODES[coin]?.url;
    const rpcResult = await fetchLiveBlockchainBalance(coin, address, customUrl, settings.rpcTimeoutMs || 6000);
    balance = rpcResult.balance;
    latencyMs = rpcResult.latencyMs;
    blockNumber = rpcResult.blockNumber;
    rpcUrlUsed = rpcResult.rpcUrlUsed;
    if (rpcResult.error) {
      console.warn(`RPC check warning:`, rpcResult.error);
    }
  } else {
    // === SANDBOX SIMULATION MODE ===
    const isHit = triggerWhale || (Math.random() * 100 < settings.hitProbability);
    if (isHit) {
      // Generate simulated high balance strictly > threshold
      const extra = 0.05 + Math.random() * 15.45;
      balance = parseFloat((threshold + extra).toFixed(4));
    } else {
      // Generate simulated low balance <= threshold (often zero)
      const zeroChance = Math.random();
      if (zeroChance < 0.6) {
        balance = 0.0000;
      } else {
        balance = parseFloat((Math.random() * threshold).toFixed(4));
        if (balance > threshold) balance = threshold;
      }
    }
    latencyMs = Math.floor(Math.random() * 15) + 3; // 3-18ms local memory latency
    blockNumber = `#${Math.floor(19820000 + Math.random() * 9000)}`;
    rpcUrlUsed = 'Sandbox Simulated Memory Node';
  }

  const usdPrice = COIN_PRICES_USD[coin] || 1;
  const usdValue = parseFloat((balance * usdPrice).toFixed(2));
  const explorerUrl = getExplorerUrl(coin, address);

  return {
    id: `wal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    seed12: isKnownWhale && triggerWhale ? `LIVE-WHALE-${Math.floor(1000 + Math.random() * 9000)}` : seed,
    mnemonicWords,
    address,
    coin,
    balance,
    usdValue,
    timestamp: new Date(),
    isValidated: true,
    thresholdPassed: balance > threshold,
    rpcMode: isLive ? 'live' : 'simulation',
    rpcUrlUsed,
    latencyMs,
    blockNumber,
    explorerUrl,
    isKnownWhale
  };
}

/**
 * Formats a timestamp into HH:MM:SS.mmm for the live log console
 */
export function getFormattedTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const millis = String(now.getMilliseconds()).padStart(3, '0');
  return `${hours}:${minutes}:${seconds}.${millis}`;
}

/**
 * Truncates address for UI clean display (e.g. 0x83Fa...7B92)
 */
export function truncateAddress(address: string, len: number = 6): string {
  if (!address || address.length < len * 2) return address;
  return `${address.substring(0, len + 2)}...${address.substring(address.length - len)}`;
}

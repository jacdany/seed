export type ScannerState = 'idle' | 'generating' | 'validating' | 'checking_wallet' | 'verifying_balance' | 'paused' | 'hit_found';

export type CoinType = 'ETH' | 'POL' | 'SOL' | 'BTC' | 'BNB' | 'DUMMY';

export type RpcMode = 'live' | 'simulation';

export interface RpcNodeInfo {
  name: string;
  url: string;
  symbol: string;
  explorer: string;
  type: 'evm' | 'solana' | 'bitcoin' | 'dummy';
  chainId?: number;
}

export interface WalletRecord {
  id: string;
  seed12: string;
  mnemonicWords: string;
  address: string;
  coin: CoinType;
  balance: number;
  usdValue: number;
  timestamp: Date;
  isValidated: boolean;
  thresholdPassed: boolean;
  // Live RPC fields
  rpcMode: RpcMode;
  rpcUrlUsed?: string;
  latencyMs?: number;
  blockNumber?: number | string;
  explorerUrl?: string;
  isKnownWhale?: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  step: 'INIT' | 'GENERATE' | 'VALIDATE' | 'WALLET_CHECK' | 'VERIFY';
  message: string;
  seed?: string;
  balance?: number;
  latencyMs?: number;
  rpcUrl?: string;
}

export interface ScannerStats {
  totalCycles: number;
  validSeeds: number;
  invalidSeeds: number;
  walletsChecked: number;
  lowBalanceCount: number; // <= 0.9
  highBalanceCount: number; // > 0.9
  totalCoinsFound: number;
  totalUsdFound: number;
  startTime: number | null;
  scanRate: number; // scans per second
  avgLatencyMs: number;
}

export interface ScannerSettings {
  speedMs: number; // Interval in millis: 100, 400, 1200, etc.
  threshold: number; // Default 0.9
  coin: CoinType;
  hitProbability: number; // Percentage chance of balance > threshold in simulation (e.g., 15%)
  seedPassRate: number; // Percentage chance of 12-char seed passing validation (e.g., 85%)
  autoContinueAfterHit: boolean;
  soundEnabled: boolean;
  showMnemonic: boolean;
  // New Live RPC Settings
  rpcMode: RpcMode;
  customRpcUrls: Record<CoinType, string>;
  includeWhaleTargets: boolean; // When checked in live mode, periodically tests known live funded addresses to demonstrate real hits > 0.9!
  rpcTimeoutMs: number;
}

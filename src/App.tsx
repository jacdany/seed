import { useState, useEffect, useRef, useCallback } from 'react';
import { Copy, Play, Square, Eye, EyeOff, FileText } from 'lucide-react';
import { ScannerState, WalletRecord, LogEntry, ScannerStats, ScannerSettings, CoinType } from './types';
import { generate12CharSeed, generate12WordMnemonic, validateSeedChecksum, evaluateWalletBalance, getFormattedTime } from './utils/generators';
import { DEFAULT_RPC_NODES } from './utils/rpc';
import { soundEngine } from './utils/sound';

const DEFAULT_SETTINGS: ScannerSettings = {
  speedMs: 600,
  threshold: 0.9,
  coin: 'ETH',
  hitProbability: 16,
  seedPassRate: 85,
  autoContinueAfterHit: true,
  soundEnabled: false,
  showMnemonic: true,
  rpcMode: 'live',
  customRpcUrls: {
    ETH: DEFAULT_RPC_NODES.ETH.url,
    POL: DEFAULT_RPC_NODES.POL.url,
    BNB: DEFAULT_RPC_NODES.BNB.url,
    SOL: DEFAULT_RPC_NODES.SOL.url,
    BTC: DEFAULT_RPC_NODES.BTC.url,
    DUMMY: DEFAULT_RPC_NODES.DUMMY.url,
  },
  includeWhaleTargets: true,
  rpcTimeoutMs: 6000,
};

const DEFAULT_STATS: ScannerStats = {
  totalCycles: 0,
  validSeeds: 0,
  invalidSeeds: 0,
  walletsChecked: 0,
  lowBalanceCount: 0,
  highBalanceCount: 0,
  totalCoinsFound: 0,
  totalUsdFound: 0,
  startTime: null,
  scanRate: 0,
  avgLatencyMs: 0,
};

const chainButtons: { label: string; value: CoinType | 'ALL' }[] = [
  { label: 'ALL', value: 'ALL' },
  { label: 'ETH', value: 'ETH' },
  { label: 'POL', value: 'POL' },
  { label: 'AVAX', value: 'BNB' },
  { label: 'ARB', value: 'SOL' },
  { label: 'BASE', value: 'BTC' },
];

const addressRows = [
  { label: 'ETH', key: 'ETH' },
  { label: 'POL', key: 'POL' },
  { label: 'AVAX', key: 'BNB' },
  { label: 'ARB', key: 'SOL' },
  { label: 'BASE', key: 'BTC' },
] as const;

function maskMiddle(value: string, left = 6, right = 6) {
  if (!value) return '—';
  if (value.length <= left + right) return value;
  return `${value.slice(0, left)}${'*'.repeat(Math.max(6, value.length - left - right))}${value.slice(-right)}`;
}

function seedMask(seed: string, visible: boolean) {
  if (!seed) return '**** **** **** **** **** ****';
  if (visible) return seed;
  return seed
    .split(' ')
    .map((chunk) => '*'.repeat(Math.max(4, chunk.length)))
    .join(' ');
}

export default function App() {
  const [scannerState, setScannerState] = useState<ScannerState>('idle');
  const [selectedChain, setSelectedChain] = useState<CoinType | 'ALL'>('ALL');
  const [showAddresses, setShowAddresses] = useState(false);
  const [showSeed, setShowSeed] = useState(false);
  const [copied, setCopied] = useState(false);

  const [currentSeed, setCurrentSeed] = useState<string>('');
  const [currentMnemonic, setCurrentMnemonic] = useState<string>('');
  const [currentWallet, setCurrentWallet] = useState<WalletRecord | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [foundWallets, setFoundWallets] = useState<WalletRecord[]>([]);
  const [stats, setStats] = useState<ScannerStats>(DEFAULT_STATS);
  const [settings] = useState<ScannerSettings>(DEFAULT_SETTINGS);

  const loopTimerRef = useRef<number | null>(null);
  const settingsRef = useRef<ScannerSettings>(settings);
  settingsRef.current = settings;
  const latencyRef = useRef({ sum: 0, count: 0 });

  const addLog = useCallback((
    level: LogEntry['level'],
    step: LogEntry['step'],
    message: string,
    seed?: string,
    balance?: number,
    latencyMs?: number
  ) => {
    const newEntry: LogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: getFormattedTime(),
      level,
      step,
      message,
      seed,
      balance,
      latencyMs,
    };
    setLogs((prev) => [newEntry, ...prev].slice(0, 80));
  }, []);

  const updateStats = useCallback((updater: (prev: ScannerStats) => ScannerStats) => {
    setStats((prev) => {
      const next = updater(prev);
      if (next.startTime) {
        const elapsedSec = (Date.now() - next.startTime) / 1000;
        next.scanRate = elapsedSec > 0 ? parseFloat((next.totalCycles / elapsedSec).toFixed(1)) : 0;
      }
      if (latencyRef.current.count > 0) {
        next.avgLatencyMs = parseFloat((latencyRef.current.sum / latencyRef.current.count).toFixed(1));
      }
      return next;
    });
  }, []);

  const executeCycle = useCallback(async () => {
    const s = settingsRef.current;
    const seed12 = generate12CharSeed();
    const mnemonic = generate12WordMnemonic();
    setScannerState('generating');
    setCurrentSeed(seed12);
    setCurrentMnemonic(mnemonic);
    setCurrentWallet(null);

    soundEngine.playGenerate();

    const checksum = validateSeedChecksum(seed12, s.seedPassRate);
    updateStats((prev) => ({
      ...prev,
      totalCycles: prev.totalCycles + 1,
      startTime: prev.startTime || Date.now(),
      validSeeds: prev.validSeeds + (checksum.valid ? 1 : 0),
      invalidSeeds: prev.invalidSeeds + (checksum.valid ? 0 : 1),
    }));

    if (!checksum.valid) {
      addLog('warn', 'VALIDATE', 'SEED REJECTED', seed12);
      setScannerState('verifying_balance');
      loopTimerRef.current = window.setTimeout(() => executeCycle(), Math.max(80, s.speedMs));
      return;
    }

    setScannerState('checking_wallet');
    const wallet = await evaluateWalletBalance(seed12, s, false);
    if (wallet.latencyMs) {
      latencyRef.current.sum += wallet.latencyMs;
      latencyRef.current.count += 1;
    }
    setCurrentWallet(wallet);

    updateStats((prev) => ({ ...prev, walletsChecked: prev.walletsChecked + 1 }));
    setScannerState('verifying_balance');

    if (wallet.thresholdPassed) {
      setScannerState('hit_found');
      soundEngine.playJackpotHit();
      setFoundWallets((prev) => [wallet, ...prev]);
      addLog('success', 'VERIFY', `✦ HIT ${maskMiddle(wallet.address, 6, 6)} | ${wallet.balance} ${wallet.coin}`, seed12, wallet.balance, wallet.latencyMs);
      updateStats((prev) => ({
        ...prev,
        highBalanceCount: prev.highBalanceCount + 1,
        totalCoinsFound: parseFloat((prev.totalCoinsFound + wallet.balance).toFixed(6)),
        totalUsdFound: parseFloat((prev.totalUsdFound + wallet.usdValue).toFixed(2)),
      }));
    } else {
      addLog('warn', 'VERIFY', `SCAN ${maskMiddle(wallet.address, 6, 6)} | ${wallet.balance} ${wallet.coin}`, seed12, wallet.balance, wallet.latencyMs);
      updateStats((prev) => ({ ...prev, lowBalanceCount: prev.lowBalanceCount + 1 }));
    }

    if (scannerState !== 'paused') {
      loopTimerRef.current = window.setTimeout(() => executeCycle(), Math.max(80, s.speedMs));
    }
  }, [addLog, updateStats, scannerState]);

  const handleInit = () => {
    if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    setScannerState('generating');
    addLog('info', 'INIT', '—— SCAN STARTED ——');
    executeCycle();
  };

  const handleHalt = () => {
    if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    setScannerState('paused');
    addLog('warn', 'INIT', 'SCAN HALTED');
  };

  const handleCopy = async () => {
    const payload = `${currentWallet?.address || ''}\n${currentSeed}\n${currentMnemonic}`;
    await navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    };
  }, []);

  const running = scannerState !== 'idle' && scannerState !== 'paused' && scannerState !== 'hit_found';
  const activeAddress = currentWallet?.address || '';

  return (
    <div className="min-h-screen bg-black text-[#d59cff]">
      <div className="mx-auto min-h-screen max-w-md bg-[#0a0212] px-3 py-4 font-mono sm:px-4">
        <div className="mx-auto border border-[#5c43d6]/50 bg-[#0b0211] p-3 shadow-[0_0_0_1px_rgba(121,69,255,0.15),0_0_30px_rgba(106,0,255,0.08)]">
          <div className="mb-3 border-b border-[#4b3cc7]/40 pb-3">
            <h1 className="text-[34px] font-black uppercase tracking-widest text-[#cb75ff] drop-shadow-[0_0_6px_rgba(203,117,255,0.45)] sm:text-[40px]">
              HUNT NOW_
            </h1>
            <p className="mt-1 text-[14px] font-bold uppercase tracking-wide text-[#473d63]">
              Attempts: <span className="ml-2 text-[#5d5677]">{stats.totalCycles}</span>
            </p>
          </div>

          <div className="mb-4 grid grid-cols-4 gap-2">
            {chainButtons.map((chain, index) => (
              <button
                key={chain.label}
                onClick={() => setSelectedChain(chain.value)}
                className={`border px-2 py-3 text-center text-[13px] font-bold uppercase tracking-wide transition-all ${
                  selectedChain === chain.value
                    ? 'border-[#6d63ff] bg-[#191b3d] text-[#d78dff] shadow-[0_0_10px_rgba(109,99,255,0.15)]'
                    : 'border-[#322a73] bg-[#1a1732] text-[#bc72ff]'
                } ${index > 3 ? 'col-span-1' : ''}`}
              >
                <span className="mr-2 text-[#d678ff]">■</span>
                {chain.label}
              </button>
            ))}
          </div>

          <div className="mb-4 border border-[#4b3cc7] bg-[#12051f] p-4 shadow-[inset_0_0_20px_rgba(90,0,150,0.08)]">
            <div className="mb-3 flex items-center justify-between text-[13px] uppercase text-[#4e4664]">
              <span className="font-bold">Address:</span>
              <button
                onClick={() => setShowAddresses((v) => !v)}
                className="flex items-center gap-1 text-[#5b5375]"
              >
                {showAddresses ? <EyeOff size={14} /> : <Eye size={14} />} show
              </button>
            </div>
            <div className="space-y-2 text-[14px] sm:text-[15px]">
              {addressRows.map((row) => {
                const isActive = selectedChain === 'ALL' || selectedChain === row.key;
                return (
                  <div key={row.label} className="grid grid-cols-[56px_1fr] gap-3">
                    <span className="font-black text-[#e6ba39]">{row.label}</span>
                    <span className={`${isActive ? 'text-[#a987e7]' : 'text-[#53486c]'}`}>
                      {isActive ? (showAddresses ? activeAddress || '—' : maskMiddle(activeAddress || '', 6, 6)) : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-4 border border-[#4b3cc7] bg-[#12051f] p-4">
            <div className="mb-3 flex items-center justify-between text-[13px] uppercase text-[#4e4664]">
              <span className="font-bold">Seed:</span>
              <button
                onClick={() => setShowSeed((v) => !v)}
                className="flex items-center gap-1 text-[#5b5375]"
              >
                {showSeed ? <EyeOff size={14} /> : <Eye size={14} />} show
              </button>
            </div>
            <div className="min-h-[44px] break-words text-[15px] font-bold leading-7 tracking-[0.25em] text-[#c58cff]">
              {seedMask(currentMnemonic || currentSeed || '**** **** **** ****', showSeed)}
            </div>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-3">
            <button
              onClick={running ? handleHalt : handleInit}
              className={`flex min-h-[96px] flex-col items-center justify-center border text-center ${
                running
                  ? 'border-[#6f170f] bg-[#f1250f] text-white'
                  : 'border-[#39409c] bg-[#232746] text-white'
              }`}
            >
              {running ? <Square className="mb-2 h-8 w-8 fill-white" /> : <Play className="mb-2 h-8 w-8 fill-white" />}
              <span className="text-[18px] font-black tracking-widest">{running ? 'HALT' : 'INIT'}</span>
            </button>

            <button
              onClick={handleCopy}
              className="flex min-h-[96px] flex-col items-center justify-center border border-[#4b3cc7] bg-[#12051f] text-[#a95dff]"
            >
              <Copy className="mb-2 h-8 w-8" />
              <span className="text-[18px] font-black tracking-widest">{copied ? 'COPIED' : 'COPY'}</span>
            </button>

            <button
              onClick={() => setShowAddresses(true)}
              className="flex min-h-[96px] flex-col items-center justify-center border border-[#2b8a79] bg-[#0b0615] px-2 text-[#34d39a]"
            >
              <FileText className="mb-2 h-8 w-8" />
              <span className="text-[18px] font-black leading-tight tracking-widest">VIEW HIT LOG</span>
            </button>
          </div>

          <div className="border border-[#4b3cc7] bg-[#12051f] p-4">
            <div className="mb-3 flex items-center justify-between gap-2 text-[13px] uppercase">
              <span className="text-[#3f3659]">$ ./hits.log</span>
              <span className="font-black text-[#e6ba39]">
                {stats.highBalanceCount} HIT{stats.highBalanceCount === 1 ? '' : 'S'} • {stats.totalCoinsFound.toFixed(6)}
              </span>
            </div>

            <div className="max-h-[180px] space-y-2 overflow-auto pr-1 text-[13px] leading-6">
              {logs.length === 0 ? (
                <div className="text-[#4b3f65]">—— WAITING ——</div>
              ) : (
                logs.slice(0, 8).reverse().map((log) => (
                  <div key={log.id} className="whitespace-pre-wrap break-words">
                    {log.level === 'success' ? (
                      <span className="font-bold text-[#23d79f]">✦ {log.message}</span>
                    ) : log.level === 'warn' ? (
                      <span className="font-bold text-[#cda245]">—— {log.message} ——</span>
                    ) : (
                      <span className="text-[#7664a0]">{log.message}</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {foundWallets[0] && (
            <div className="mt-4 border border-[#4b3cc7] bg-[#12051f] p-4">
              <div className="mb-2 flex items-center justify-between text-[12px] uppercase text-[#d0aa36]">
                <span className="font-black">Hit #1</span>
                <button className="border border-[#8a3b31] bg-[#3a1512] px-3 py-1 font-bold text-[#f16352]">CLEAR HIT</button>
              </div>
              <div className="mb-3 text-[22px] font-black text-[#1fe0b6] sm:text-[28px]">
                ${foundWallets[0].usdValue.toFixed(2)} {foundWallets[0].coin}
              </div>
              <div className="mb-1 text-[13px] font-black uppercase text-[#d0aa36]">Chain: {foundWallets[0].coin}</div>
              <div className="mb-1 text-[13px] uppercase text-[#433c5e]">Address:</div>
              <div className="mb-3 break-words text-[14px] font-bold text-[#9f85e6]">{maskMiddle(foundWallets[0].address, 8, 8)}</div>
              <div className="mb-1 text-[13px] uppercase text-[#433c5e]">Seed Phrase (first 6 words):</div>
              <div className="mb-4 text-[15px] font-bold text-[#4addc0]">{foundWallets[0].mnemonicWords.split(' ').slice(0, 6).join(' ')}</div>

              <div className="mb-4 border border-[#7f4d26] bg-[#2b1307] p-4 text-[#c68a4a]">
                <div className="mb-2 text-[14px] font-black uppercase">⚠ Save Your Seed</div>
                <div className="text-[13px] leading-6 text-[#b98b68]">
                  Press the Save Seed button below to save your full seed phrase and address to <span className="font-black text-[#ea5d5d]">Balance_Found.txt</span>.
                </div>
              </div>

              <div className="mb-4 border border-[#1a6f4f] bg-[#062015] p-4 text-[#4ad59f]">
                <div className="mb-2 text-[14px] font-black uppercase">Avalanche Network</div>
                <div className="text-[13px] leading-6 text-[#6dc0a0]">
                  Chain requirement is already completed. Press on Save Seed button to save seed phrases.
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button className="border border-[#2f8d6e] bg-[#0c2b20] px-5 py-3 text-[16px] font-black uppercase tracking-widest text-[#5be4b5]">
                  Save Seeds
                </button>
                <span className="text-[13px] text-[#50c6a0]">Seeds Saved in Balance_Found.txt</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { KeyRound, ShieldCheck, ShieldX, Coins, RefreshCw, Sparkles, ArrowRight, Lock, CheckCircle2, AlertCircle, Terminal, Globe, ExternalLink, Activity } from 'lucide-react';
import { ScannerState, WalletRecord, ScannerSettings } from '../types';

interface WorkflowVisualizerProps {
  scannerState: ScannerState;
  currentSeed: string | null;
  currentMnemonic: string | null;
  isValidated: boolean | null;
  currentChecksum: string | null;
  currentWallet: WalletRecord | null;
  settings: ScannerSettings;
  onViewInVault: () => void;
  onResumeAfterHit: () => void;
}

export const WorkflowVisualizer: React.FC<WorkflowVisualizerProps> = ({
  scannerState,
  currentSeed,
  currentMnemonic,
  isValidated,
  currentChecksum,
  currentWallet,
  settings,
  onViewInVault,
  onResumeAfterHit,
}) => {
  const isIdle = scannerState === 'idle';
  const isGenerating = scannerState === 'generating';
  const isValidatedStep = scannerState === 'validating';
  const isCheckingWallet = scannerState === 'checking_wallet';
  const isVerifying = scannerState === 'verifying_balance' || scannerState === 'hit_found';
  const isHit = scannerState === 'hit_found' || (currentWallet && currentWallet.thresholdPassed);
  const isLive = settings.rpcMode === 'live';

  const getStepBorder = (stepNum: number) => {
    if (isIdle && !currentSeed) return 'border-slate-800 bg-slate-900/40 opacity-70';
    if (stepNum === 1 && isGenerating) return 'border-cyan-500/80 bg-cyan-950/30 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500';
    if (stepNum === 2 && isValidatedStep) return 'border-blue-500/80 bg-blue-950/30 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500';
    if (stepNum === 3 && isCheckingWallet) return 'border-purple-500/80 bg-purple-950/30 shadow-lg shadow-purple-500/10 ring-1 ring-purple-500';
    if (stepNum === 4 && isVerifying) {
      if (isHit) return 'border-emerald-500 bg-emerald-950/40 shadow-xl shadow-emerald-500/20 ring-2 ring-emerald-500 animate-pulse';
      return 'border-amber-500/80 bg-amber-950/30 shadow-lg shadow-amber-500/10 ring-1 ring-amber-500';
    }
    return 'border-slate-800/90 bg-slate-900/80';
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Title & Loop status */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-sm font-mono font-bold uppercase text-slate-300 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          Real-Time 4-Stage Autonomous Blockchain Pipeline
        </h3>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-mono px-2 py-0.5 rounded font-bold border ${isLive ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' : 'bg-purple-950 text-purple-300 border-purple-500/40'}`}>
            {isLive ? '🌐 LIVE RPC INTERROGATE' : '🧪 SANDBOX MEMORY'}
          </span>
          {scannerState !== 'idle' && (
            <span className="text-xs font-mono text-cyan-400 animate-pulse flex items-center gap-1.5 font-bold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              LOOP CYCLE IN PROGRESS...
            </span>
          )}
        </div>
      </div>

      {/* 4-Column Step Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 relative">
        
        {/* STEP 1: 12-CHAR GENERATOR */}
        <div className={`rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${getStepBorder(1)}`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-black text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                STAGE [01]
              </span>
              <KeyRound className="w-5 h-5 text-cyan-400" />
            </div>
            <h4 className="text-base font-extrabold text-slate-100 font-mono mb-1">
              12-Char Key Generator
            </h4>
            <p className="text-xs text-slate-400 mb-4 font-sans">
              Algorithmic synthesis of 12-char alphanumeric sequences &amp; cryptographic seed phrases.
            </p>

            <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800/80 mb-2 font-mono text-center">
              <span className="text-[10px] uppercase block text-slate-500 mb-1">Generated Seed Key</span>
              {currentSeed ? (
                <span className="text-lg font-black text-cyan-300 tracking-wider inline-block">
                  {currentSeed}
                </span>
              ) : (
                <span className="text-sm text-slate-600 animate-pulse">Waiting for INIT...</span>
              )}
            </div>

            {settings.showMnemonic && currentMnemonic && (
              <div className="p-2.5 bg-slate-950/50 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-400 line-clamp-2">
                <span className="text-slate-500 font-bold mr-1">BIP39 Sim:</span>
                {currentMnemonic}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Length: 12 Chars</span>
            <span className="text-cyan-400 font-semibold flex items-center gap-1">
              Ready <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* STEP 2: SEED VALIDATION MODULE */}
        <div className={`rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${getStepBorder(2)}`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-black text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/30">
                STAGE [02]
              </span>
              {isValidated === true ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              ) : isValidated === false ? (
                <ShieldX className="w-5 h-5 text-amber-400" />
              ) : (
                <Lock className="w-5 h-5 text-slate-600" />
              )}
            </div>
            <h4 className="text-base font-extrabold text-slate-100 font-mono mb-1">
              Validate Seed Checksum
            </h4>
            <p className="text-xs text-slate-400 mb-4 font-sans">
              Checks cryptographic parity &amp; entropy rules before broadcasting to Live RPC nodes.
            </p>

            <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800/80 text-center font-mono">
              <span className="text-[10px] uppercase block text-slate-500 mb-1.5">Validation Result</span>
              {isValidated === null ? (
                <span className="text-sm text-slate-600 animate-pulse">Awaiting seed input...</span>
              ) : isValidated === true ? (
                <div className="flex items-center justify-center gap-2 text-emerald-400 font-extrabold text-sm bg-emerald-950/50 py-1.5 rounded-lg border border-emerald-500/30">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>VALIDATED (PASSED)</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 text-amber-400 font-extrabold text-sm bg-amber-950/50 py-1.5 rounded-lg border border-amber-500/30 animate-pulse">
                  <AlertCircle className="w-4 h-4" />
                  <span>INVALID REJECTED!</span>
                </div>
              )}
            </div>

            {currentChecksum && (
              <div className="mt-2 text-[11px] font-mono text-center text-slate-400">
                Checksum Code: <span className="text-blue-300 font-bold">{currentChecksum}</span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Pass Rate: {settings.seedPassRate}%</span>
            <span className="text-blue-400 font-semibold flex items-center gap-1">
              Connect RPC <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* STEP 3: LIVE RPC / DUMMY WALLET CHECKER */}
        <div className={`rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${getStepBorder(3)}`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-black text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/30">
                STAGE [03]
              </span>
              <Globe className="w-5 h-5 text-purple-400" />
            </div>
            <h4 className="text-base font-extrabold text-slate-100 font-mono mb-1 flex items-center gap-1.5">
              <span>{isLive ? 'Live RPC Wallet Query' : 'Dummy Wallet Checker'}</span>
            </h4>
            <p className="text-xs text-slate-400 mb-4 font-sans">
              {isLive 
                ? `Connects to real ${settings.coin} JSON-RPC endpoint to interrogate actual on-chain reserve balance.`
                : `Mounts valid seed to an emulated blockchain wallet address & queries local sandbox memory.`}
            </p>

            <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800/80 font-mono text-center">
              <span className="text-[10px] uppercase block text-slate-500 mb-1">
                {isLive ? `Queried On-Chain Address (${settings.coin})` : `Mounted Dummy Address (${settings.coin})`}
              </span>
              {currentWallet ? (
                <div className="space-y-1.5 text-left">
                  <span className="text-xs font-bold text-purple-300 bg-purple-950/60 px-2 py-0.5 rounded block truncate border border-purple-500/20 text-center">
                    {currentWallet.address}
                  </span>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-900 pt-1">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3 h-3 text-cyan-400" />
                      RTT: <strong className="text-slate-200">{currentWallet.latencyMs}ms</strong>
                    </span>
                    <span className="text-emerald-400 font-bold truncate max-w-[120px]">
                      {currentWallet.blockNumber || 'HTTP 200 OK'}
                    </span>
                  </div>
                </div>
              ) : (
                <span className="text-sm text-slate-600 animate-pulse text-center block">Awaiting RPC payload...</span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="truncate max-w-[120px]" title={currentWallet?.rpcUrlUsed}>
              {isLive ? `Node: ${currentWallet?.rpcUrlUsed ? new URL(currentWallet.rpcUrlUsed).hostname : 'RPC Active'}` : 'Sim: Local Sandbox'}
            </span>
            <span className="text-purple-400 font-semibold flex items-center gap-1 shrink-0">
              Verify Amt <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* STEP 4: BALANCE VERIFICATION (> 0.9 THRESHOLD) */}
        <div className={`rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${getStepBorder(4)}`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                STAGE [04]
              </span>
              <Coins className="w-5 h-5 text-emerald-400" />
            </div>
            <h4 className="text-base font-extrabold text-slate-100 font-mono mb-1">
              Verify Amount &gt; {settings.threshold}
            </h4>
            <p className="text-xs text-slate-400 mb-4 font-sans">
              Evaluates returned balance. If $\le {settings.threshold}$, loops back to start automatically!
            </p>

            <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800/80 text-center font-mono">
              <span className="text-[10px] uppercase block text-slate-500 mb-1">Real Balance Output</span>
              {!currentWallet ? (
                <span className="text-sm text-slate-600 animate-pulse">Waiting for ledger...</span>
              ) : currentWallet.thresholdPassed ? (
                <div className="p-2.5 bg-emerald-950/90 rounded-lg border border-emerald-500 text-emerald-300 shadow-inner shadow-emerald-500/20">
                  <div className="text-xl font-extrabold flex items-center justify-center gap-1 text-emerald-400">
                    <Sparkles className="w-5 h-5 text-yellow-400 animate-bounce" />
                    <span>{currentWallet.balance} {settings.coin}</span>
                  </div>
                  <div className="text-[11px] text-emerald-200 block font-bold mt-0.5">
                    SUCCESS! &gt; {settings.threshold} PASSED! (${currentWallet.usdValue})
                  </div>
                  {currentWallet.explorerUrl && currentWallet.explorerUrl !== '#' && (
                    <a
                      href={currentWallet.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-cyan-300 hover:underline mt-1 pt-1 border-t border-emerald-800/60 w-full justify-center"
                    >
                      <span>Verify on Explorer</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              ) : (
                <div className="p-2 bg-slate-900/90 rounded-lg border border-amber-600/30 text-amber-300">
                  <div className="text-base font-extrabold text-slate-300">
                    {currentWallet.balance.toFixed(4)} {settings.coin}
                  </div>
                  <div className="text-[10px] text-amber-400 flex items-center justify-center gap-1 mt-1 font-bold">
                    <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />
                    <span>≤ {settings.threshold} Threshold — Auto-Repeating...</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono">
            {isHit && currentWallet?.thresholdPassed ? (
              <div className="flex items-center justify-between w-full">
                <button
                  onClick={onViewInVault}
                  className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded text-xs transition-colors"
                >
                  VIEW IN VAULT
                </button>
                {!settings.autoContinueAfterHit && (
                  <button
                    onClick={onResumeAfterHit}
                    className="px-2 py-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 rounded text-xs"
                  >
                    CONTINUE
                  </button>
                )}
              </div>
            ) : (
              <div className="w-full flex items-center justify-between text-slate-400">
                <span>Rule: &gt; {settings.threshold}</span>
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  Loop Back <RefreshCw className="w-3 h-3 animate-spin" />
                </span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

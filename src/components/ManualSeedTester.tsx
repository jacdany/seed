import React, { useState } from 'react';
import { Wrench, Key, CheckCircle, XCircle, RefreshCw, ArrowRight, ShieldCheck, Coins, HelpCircle, Globe, Sparkles } from 'lucide-react';
import { ScannerSettings, WalletRecord } from '../types';
import { generate12CharSeed, validateSeedChecksum, evaluateWalletBalance } from '../utils/generators';
import { soundEngine } from '../utils/sound';

interface ManualSeedTesterProps {
  settings: ScannerSettings;
  onSaveToVault: (wallet: WalletRecord) => void;
}

export const ManualSeedTester: React.FC<ManualSeedTesterProps> = ({ settings, onSaveToVault }) => {
  const [inputSeed, setInputSeed] = useState('8F3A-7K9M-2W1L');
  const [isTesting, setIsTesting] = useState(false);
  const [result, setResult] = useState<{
    valid: boolean;
    checksum: string;
    wallet: WalletRecord;
  } | null>(null);

  const isLive = settings.rpcMode === 'live';

  const handleGenerateRandom = () => {
    const s = generate12CharSeed();
    setInputSeed(s);
    setResult(null);
    soundEngine.playGenerate();
  };

  const runManualTest = async (forceWhale: boolean = false) => {
    if (!inputSeed.trim() && !forceWhale) return;
    setIsTesting(true);
    setResult(null);
    soundEngine.playGenerate();

    const testSeed = forceWhale ? 'LIVE-WHALE-TEST' : inputSeed;

    setTimeout(async () => {
      const checksumRes = validateSeedChecksum(testSeed, forceWhale ? 100 : 95);
      if (checksumRes.valid) {
        soundEngine.playValidatePass();
      } else {
        soundEngine.playReject();
      }

      // Execute live RPC or simulated evaluation
      const walletRes = await evaluateWalletBalance(testSeed, settings, forceWhale);

      setResult({
        valid: checksumRes.valid,
        checksum: checksumRes.checksum,
        wallet: walletRes
      });
      setIsTesting(false);

      if (walletRes.thresholdPassed && checksumRes.valid) {
        soundEngine.playJackpotHit();
        onSaveToVault(walletRes);
      }
    }, 400);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Workbench Header */}
      <div className="bg-gradient-to-br from-slate-900 via-purple-950/40 to-slate-950 border border-purple-500/30 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 font-mono text-xs font-bold uppercase mb-1">
            <Wrench className="w-4 h-4 text-purple-400" />
            <span>INTERACTIVE MANUAL RPC &amp; SEED BENCHMARKING</span>
          </div>
          <h2 className="text-2xl font-black font-mono text-slate-100">
            12-Char Manual RPC Validator Sandbox
          </h2>
          <p className="text-sm text-slate-400 font-sans mt-1">
            Input custom keys or test live on-chain targets against {isLive ? <strong className="text-emerald-400">Live {settings.coin} Mainnet RPCs</strong> : <strong className="text-purple-300">Local Memory Simulation</strong>}. Checks if amount is <strong className="text-emerald-400">&gt; {settings.threshold} {settings.coin}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            onClick={handleGenerateRandom}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <RefreshCw className="w-4 h-4" />
            <span>GENERATE RANDOM</span>
          </button>
        </div>
      </div>

      {/* Input Box & Execute Button */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div>
          <label className="text-xs font-mono uppercase font-bold text-slate-400 block mb-2 flex items-center gap-1.5">
            <Key className="w-4 h-4 text-cyan-400" />
            Enter 12-Character Seed Sequence (formatted as XXXX-XXXX-XXXX or pure 12 chars):
          </label>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              maxLength={19}
              value={inputSeed}
              onChange={(e) => setInputSeed(e.target.value.toUpperCase())}
              placeholder="e.g. 7B9F-2M8P-3R4Q"
              className="flex-1 px-4 py-3 bg-slate-950 border-2 border-slate-800 focus:border-purple-500 rounded-xl font-mono text-lg font-black text-cyan-300 tracking-wider focus:outline-none placeholder:text-slate-700"
            />

            <button
              onClick={() => runManualTest(false)}
              disabled={isTesting || !inputSeed.trim()}
              className={`flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-mono font-extrabold text-base transition-all shadow-lg ${
                isTesting
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-purple-500 via-indigo-600 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-slate-950 border-2 border-purple-300/50 shadow-purple-500/25 transform active:scale-95'
              }`}
            >
              {isTesting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin text-purple-400" />
                  <span>INTERROGATING RPC...</span>
                </>
              ) : (
                <>
                  <span>VALIDATE &amp; CHECK</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Test Known Live Funded Address Demo */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Want to test a verified real active address with balance &gt; 0.9?</span>
          </div>
          <button
            onClick={() => runManualTest(true)}
            disabled={isTesting}
            className="px-4 py-2 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/50 rounded-xl font-mono text-xs font-black flex items-center gap-2 transition-all shadow-md shadow-emerald-500/10"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>TEST KNOWN ACTIVE ON-CHAIN WHALE</span>
          </button>
        </div>

        <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1 font-mono">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>If returned blockchain RPC balance &gt; {settings.threshold}, it will automatically save into your Found Wallets Vault!</span>
        </div>
      </div>

      {/* Diagnostic Execution Result */}
      {result && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6 animate-fadeIn font-mono">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-wrap gap-2">
            <h3 className="text-sm font-bold uppercase text-slate-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Manual Execution Diagnostic Review
            </h3>
            <span className={`px-2 py-0.5 rounded text-xs font-extrabold border ${
              result.wallet.rpcMode === 'live' ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40' : 'bg-purple-950 text-purple-300 border-purple-500/40'
            }`}>
              {result.wallet.rpcMode.toUpperCase()} RPC MODE ({result.wallet.latencyMs}ms RTT)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Stage 1: Validation */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block font-bold mb-2">1. Checksum Parity</span>
              {result.valid ? (
                <div className="flex items-center gap-2 text-emerald-400 font-black text-sm">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <div>VALIDATED (PASSED)</div>
                    <span className="text-[10px] text-slate-400 block font-normal">{result.checksum} OK</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-400 font-black text-sm">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <div>
                    <div>CHECKSUM REJECTED</div>
                    <span className="text-[10px] text-slate-400 block font-normal">Parity fail simulation</span>
                  </div>
                </div>
              )}
            </div>

            {/* Stage 2: Mounted Address */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block font-bold mb-2">2. Queried Address</span>
              <div className="text-xs font-black text-purple-300 truncate" title={result.wallet.address}>
                {result.wallet.address}
              </div>
              <span className="text-[10px] text-slate-400 block mt-1 truncate">
                Endpoint: {result.wallet.rpcUrlUsed ? new URL(result.wallet.rpcUrlUsed).hostname : 'Local Sim'}
              </span>
            </div>

            {/* Stage 3: Amount > 0.9 verification */}
            <div className={`p-4 rounded-xl border ${
              result.wallet.thresholdPassed
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-500/10'
                : 'bg-slate-950 border-amber-600/30 text-amber-300'
            }`}>
              <span className="text-[10px] uppercase block font-bold text-slate-400 mb-1">
                3. Amount &gt; {settings.threshold} Check
              </span>
              <div className="text-xl font-black flex items-center gap-1.5">
                <Coins className="w-5 h-5 shrink-0" />
                <span>{result.wallet.balance} {result.wallet.coin}</span>
              </div>

              <div className="mt-1 text-xs font-bold">
                {result.wallet.thresholdPassed ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    ✔ PASSED! (&gt; {settings.threshold}) Saved to Vault!
                  </span>
                ) : (
                  <span className="text-amber-400 text-[11px] flex items-center gap-1">
                    ✖ FAILED: ≤ {settings.threshold} (In auto-mode, repeats from start)
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 font-sans space-y-2">
            <p className="font-bold font-mono text-cyan-400">💡 How the Live RPC &amp; Autonomous Loop Works:</p>
            <p className="leading-relaxed">
              When operating via the <strong>INIT AUTO-SCANNER</strong> command on the main dashboard in Live RPC mode, the engine broadcasts standard JSON-RPC queries (`eth_getBalance`, `getBalance`, etc.) directly to public network nodes. Any address returning <strong>≤ {settings.threshold} {settings.coin}</strong> is discarded, and the generator immediately iterates without interruption!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

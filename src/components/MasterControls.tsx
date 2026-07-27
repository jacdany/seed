import React from 'react';
import { Play, Pause, RotateCcw, StepForward, Zap, ArrowRight, Radio, Globe, Sparkles, Server } from 'lucide-react';
import { ScannerState, ScannerSettings, CoinType } from '../types';
import { DEFAULT_RPC_NODES } from '../utils/rpc';

interface MasterControlsProps {
  scannerState: ScannerState;
  onInitStart: () => void;
  onPause: () => void;
  onSingleStep: () => void;
  onReset: () => void;
  settings: ScannerSettings;
  onUpdateSpeed: (speedMs: number) => void;
  onUpdateCoin: (coin: CoinType) => void;
  onToggleRpcMode: () => void;
  onTestKnownFundedTarget: () => void;
}

export const MasterControls: React.FC<MasterControlsProps> = ({
  scannerState,
  onInitStart,
  onPause,
  onSingleStep,
  onReset,
  settings,
  onUpdateSpeed,
  onUpdateCoin,
  onToggleRpcMode,
  onTestKnownFundedTarget,
}) => {
  const isRunning = scannerState !== 'idle' && scannerState !== 'paused';
  const isPaused = scannerState === 'paused';
  const isLive = settings.rpcMode === 'live';
  const currentNode = DEFAULT_RPC_NODES[settings.coin] || DEFAULT_RPC_NODES.ETH;

  const coins: CoinType[] = ['ETH', 'POL', 'BNB', 'SOL', 'BTC', 'DUMMY'];

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl shadow-cyan-950/20 mb-6 relative overflow-hidden">
      {/* Decorative background visual elements */}
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top row: RPC switcher and network selectors */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-slate-800/80 mb-6 relative z-10">
        <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 font-bold">
            <Server className="w-4 h-4 text-cyan-400" />
            RPC ENGINE MODE:
          </span>

          {/* Mode Switch Button */}
          <button
            onClick={onToggleRpcMode}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-black flex items-center gap-2 transition-all transform active:scale-95 border-2 ${
              isLive
                ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500 shadow-lg shadow-emerald-500/15 animate-pulse'
                : 'bg-purple-950/90 text-purple-300 border-purple-500 hover:border-purple-400 shadow-md'
            }`}
          >
            {isLive ? (
              <>
                <Radio className="w-4 h-4 text-emerald-400 animate-spin" />
                <span>🌐 LIVE ON-CHAIN RPC (REAL BALANCES)</span>
              </>
            ) : (
              <>
                <Globe className="w-4 h-4 text-purple-400" />
                <span>🧪 SANDBOX SIMULATED MEMORY</span>
              </>
            )}
          </button>
        </div>

        {/* Network selectors */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {coins.map((c) => (
            <button
              key={c}
              onClick={() => onUpdateCoin(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                settings.coin === c
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Command row */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10">
        
        {/* Left Side Info & Instruction */}
        <div className="space-y-2 max-w-xl text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-mono font-semibold">
            <Zap className="w-3.5 h-3.5 animate-bounce text-cyan-400" />
            {isLive ? `CONNECTED TO: ${currentNode.name}` : 'LOCAL SANDBOX SIMULATION NODE'}
          </div>
          <h2 className="text-2xl font-black text-slate-100 font-mono tracking-tight">
            MASTER ENGINE COMMAND
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed font-sans">
            Press <span className="text-cyan-400 font-bold">INIT</span> to execute the autonomous scanner loop over <strong className={isLive ? 'text-emerald-400 font-extrabold' : 'text-purple-300 font-extrabold'}>{isLive ? `Real ${currentNode.name} JSON-RPC` : 'Simulated Ledger'}</strong>. Each derived address is verified; if actual balance is <span className="text-amber-400">≤ {settings.threshold} {settings.coin}</span>, the loop immediately repeats!
          </p>
        </div>

        {/* Central Master Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full lg:w-auto">
          
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-center">
            {/* THE BIG INIT / RESUME BUTTON OR PAUSE */}
            {!isRunning ? (
              <button
                onClick={onInitStart}
                className="flex-1 sm:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-cyan-500 via-teal-500 to-indigo-600 hover:from-cyan-400 hover:via-teal-400 hover:to-indigo-500 text-slate-950 font-extrabold font-mono text-lg rounded-xl shadow-xl shadow-cyan-500/25 transform active:scale-95 transition-all duration-200 border-2 border-cyan-300/50 hover:shadow-cyan-400/40 group min-w-[220px]"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-950/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="w-5 h-5 fill-current text-slate-950" />
                </div>
                <span>{isPaused ? 'RESUME AUTO-LOOP' : 'INIT AUTO-SCANNER'}</span>
              </button>
            ) : (
              <button
                onClick={onPause}
                className="flex-1 sm:flex-none flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 via-orange-600 to-red-600 hover:from-amber-400 hover:to-red-500 text-slate-950 font-extrabold font-mono text-lg rounded-xl shadow-xl shadow-amber-500/25 transform active:scale-95 transition-all duration-200 border-2 border-amber-300/50 min-w-[220px]"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-950/20 flex items-center justify-center animate-pulse">
                  <Pause className="w-5 h-5 fill-current text-slate-950" />
                </div>
                <span>PAUSE SCANNER</span>
              </button>
            )}

            {/* Single step / Test once */}
            <button
              onClick={onSingleStep}
              disabled={isRunning}
              title="Execute exactly 1 complete generation & check cycle manually"
              className={`flex items-center justify-center gap-2 px-4 py-4 rounded-xl border font-mono text-xs font-bold transition-all ${
                isRunning
                  ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                  : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 hover:border-slate-600 text-slate-300 shadow-lg'
              }`}
            >
              <StepForward className="w-4 h-4 text-purple-400" />
              <span>SINGLE CYCLE</span>
            </button>

            {/* Reset button */}
            <button
              onClick={onReset}
              title="Reset statistics and clear terminal logs"
              className="flex items-center justify-center p-4 bg-slate-900/80 hover:bg-red-950/40 border border-slate-800 hover:border-red-500/40 text-slate-400 hover:text-red-400 rounded-xl transition-all shadow-lg"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>

          {/* Test Live Known Whale Target button */}
          <button
            onClick={onTestKnownFundedTarget}
            disabled={isRunning}
            title="Inject a real known active on-chain address into the live RPC to demonstrate an immediate > 0.9 balance hit!"
            className={`w-full py-2.5 px-4 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center gap-2 border transition-all ${
              isRunning
                ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900 hover:border-emerald-400 shadow-md shadow-emerald-500/10'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400 animate-bounce" />
            <span>INJECT KNOWN ON-CHAIN TARGET (&gt;0.9 DEMO HIT)</span>
          </button>

        </div>
      </div>

      {/* Bottom Bar: Quick Settings & Workflow preview */}
      <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Speed selectors */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          <span className="text-xs font-mono text-slate-400 mr-1">LOOP SPEED:</span>
          
          <button
            onClick={() => onUpdateSpeed(2000)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
              settings.speedMs === 2000
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50 font-bold'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            SLOW (2.0s)
          </button>
          <button
            onClick={() => onUpdateSpeed(1000)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
              settings.speedMs === 1000
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            NORMAL (1.0s)
          </button>
          <button
            onClick={() => onUpdateSpeed(600)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
              settings.speedMs === 600
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/50 font-bold shadow-sm shadow-teal-500/20'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            FAST (600ms)
          </button>
          <button
            onClick={() => onUpdateSpeed(250)}
            className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
              settings.speedMs === 250
                ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 text-pink-300 border border-pink-500/50 font-bold shadow-md shadow-pink-500/20 animate-pulse'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            ⚡ TURBO (250ms)
          </button>
        </div>

        {/* Visual Workflow Steps Chain */}
        <div className="hidden xl:flex items-center gap-1.5 text-xs font-mono text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800/80">
          <span className="text-cyan-400 font-bold">1. Gen 12-Char</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-blue-400 font-bold">2. Validate</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-purple-400 font-bold">3. Live RPC Query</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-emerald-400 font-bold">4. Verify &gt; {settings.threshold}</span>
          <span className="ml-2 px-1.5 py-0.5 bg-emerald-950 text-emerald-300 rounded text-[10px] font-extrabold border border-emerald-500/30">
            {isLive ? `${settings.coin} ON-CHAIN` : 'SANDBOX'}
          </span>
        </div>

      </div>
    </div>
  );
};

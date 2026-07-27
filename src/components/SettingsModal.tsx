import React, { useState } from 'react';
import { Settings as SettingsIcon, Sliders, RefreshCw, Shield, Zap, Server, Check, Globe } from 'lucide-react';
import { ScannerSettings, CoinType } from '../types';
import { DEFAULT_RPC_NODES } from '../utils/rpc';

interface SettingsModalProps {
  settings: ScannerSettings;
  onUpdateSettings: (newSettings: Partial<ScannerSettings>) => void;
  onResetToDefaults: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetToDefaults,
}) => {
  const coins: CoinType[] = ['ETH', 'POL', 'BNB', 'SOL', 'BTC', 'DUMMY'];
  const [activeRpcCoin, setActiveRpcCoin] = useState<CoinType>(settings.coin || 'ETH');
  const [customUrlInput, setCustomUrlInput] = useState<string>(
    settings.customRpcUrls[settings.coin] || DEFAULT_RPC_NODES[settings.coin]?.url || ''
  );
  const [saveToast, setSaveToast] = useState(false);

  const handleSelectCoinForRpc = (c: CoinType) => {
    setActiveRpcCoin(c);
    setCustomUrlInput(settings.customRpcUrls[c] || DEFAULT_RPC_NODES[c]?.url || '');
  };

  const handleSaveCustomRpc = () => {
    onUpdateSettings({
      customRpcUrls: {
        ...settings.customRpcUrls,
        [activeRpcCoin]: customUrlInput.trim()
      }
    });
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2000);
  };

  const handleResetRpcForCoin = () => {
    const updated = { ...settings.customRpcUrls };
    delete updated[activeRpcCoin];
    onUpdateSettings({ customRpcUrls: updated });
    setCustomUrlInput(DEFAULT_RPC_NODES[activeRpcCoin]?.url || '');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 font-mono text-xs font-bold uppercase mb-1">
            <SettingsIcon className="w-4 h-4 text-amber-400" />
            <span>ENGINE ARCHITECTURE &amp; RPC CONFIGURATION</span>
          </div>
          <h2 className="text-2xl font-black font-mono text-slate-100">
            Live Blockchain &amp; Loop Preferences
          </h2>
          <p className="text-sm text-slate-400 font-sans mt-1">
            Customize balance decision thresholds ($&gt; 0.9$), configure live JSON-RPC node URLs, adjust network timeouts, and select target blockchains.
          </p>
        </div>

        <button
          onClick={onResetToDefaults}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 rounded-xl text-xs font-mono font-bold flex items-center gap-2 shrink-0 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>RESET TO DEFAULTS</span>
        </button>
      </div>

      {/* CARD 0: LIVE BLOCKCHAIN RPC NODE MANAGER */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
            <Server className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>Live Blockchain RPC Endpoint Manager</span>
          </div>
          <span className="text-xs text-slate-400">
            Current Mode: <strong className={settings.rpcMode === 'live' ? 'text-emerald-400' : 'text-purple-300'}>{settings.rpcMode.toUpperCase()}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs text-slate-400 font-bold block uppercase">Select Network:</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {coins.map((c) => (
                <button
                  key={c}
                  onClick={() => handleSelectCoinForRpc(c)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                    activeRpcCoin === c
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-500 font-black shadow-md shadow-emerald-500/10'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-300 font-bold uppercase flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>{DEFAULT_RPC_NODES[activeRpcCoin]?.name} RPC URL:</span>
              </label>
              <span className="text-[10px] text-slate-500">
                Default: {DEFAULT_RPC_NODES[activeRpcCoin]?.url}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                placeholder="e.g. https://eth.llamarpc.com or https://rpc.ankr.com/eth"
                className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl text-xs text-emerald-300 focus:outline-none placeholder:text-slate-700 font-mono"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleSaveCustomRpc}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-1 shrink-0"
                >
                  {saveToast ? <><Check className="w-4 h-4" /><span>SAVED!</span></> : <span>SAVE URL</span>}
                </button>
                <button
                  onClick={handleResetRpcForCoin}
                  className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-xs font-bold transition-all shrink-0"
                  title="Restore default high-uptime node"
                >
                  Reset
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              When scanning in <strong>Live RPC Mode</strong>, the engine issues real HTTP `eth_getBalance` or equivalent REST calls to this exact endpoint to retrieve authentic reserves.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
        
        {/* CARD 1: THRESHOLD & COIN SELECTOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-cyan-400 border-b border-slate-800 pb-2">
              <Sliders className="w-4 h-4" />
              <span>Target Threshold &amp; Active Currency</span>
            </div>

            {/* Threshold Adjuster */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 font-bold uppercase">
                  Balance Verification Threshold:
                </label>
                <span className="text-sm font-black text-emerald-400 px-2 py-0.5 bg-slate-950 rounded border border-emerald-500/40">
                  &gt; {settings.threshold} {settings.coin}
                </span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={settings.threshold}
                onChange={(e) => onUpdateSettings({ threshold: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0.1 (Sensitive)</span>
                <span>0.9 (Default Req)</span>
                <span>5.0 (High Value)</span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans leading-relaxed pt-1">
                Any address returning an actual on-chain or simulated balance less than or equal to this threshold (e.g. $\le {settings.threshold}$) triggers an automatic loop repeat!
              </p>
            </div>

            {/* Coin selection */}
            <div className="space-y-2 pt-2">
              <label className="text-xs text-slate-300 font-bold uppercase block">
                Default Target Blockchain:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {coins.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      onUpdateSettings({ coin: c });
                      handleSelectCoinForRpc(c);
                    }}
                    className={`py-2 rounded-xl text-xs font-black transition-all ${
                      settings.coin === c
                        ? 'bg-cyan-500 text-slate-950 border-2 border-cyan-300 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500">
            Current Condition: <span className="text-emerald-400 font-bold">Balance &gt; {settings.threshold} {settings.coin}</span>
          </div>
        </div>

        {/* CARD 2: SIMULATION WEIGHTS & SPEEDS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-lg flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-purple-400 border-b border-slate-800 pb-2">
              <Zap className="w-4 h-4" />
              <span>Simulation &amp; RPC Timeout Dynamics</span>
            </div>

            {/* Hit probability */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 font-bold">
                  Simulated / Whale Demo Hit Rate:
                </label>
                <span className="text-sm font-black text-purple-300">
                  {settings.hitProbability}%
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="50"
                step="1"
                value={settings.hitProbability}
                onChange={(e) => onUpdateSettings({ hitProbability: parseInt(e.target.value) })}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>2% (Rare)</span>
                <span>16% (Standard Demo)</span>
                <span>50% (High Frequency)</span>
              </div>
            </div>

            {/* RPC Timeout */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-300 font-bold">
                  Live RPC HTTP Timeout:
                </label>
                <span className="text-sm font-black text-blue-400">
                  {settings.rpcTimeoutMs / 1000}s
                </span>
              </div>
              <input
                type="range"
                min="2000"
                max="12000"
                step="1000"
                value={settings.rpcTimeoutMs || 6000}
                onChange={(e) => onUpdateSettings({ rpcTimeoutMs: parseInt(e.target.value) })}
                className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <p className="text-[11px] text-slate-400 font-sans">
                Protects the auto-scanner from slow public nodes by aborting timed out HTTP fetch attempts and moving instantly to the next seed cycle.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-500">
            12-Char Checksum Pass Rate fixed at {settings.seedPassRate}%.
          </div>
        </div>

        {/* CARD 3: WORKFLOW AUTOMATION SWITCHES */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg md:col-span-2">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 border-b border-slate-800 pb-2">
            <Shield className="w-4 h-4" />
            <span>Loop Execution &amp; Whale Target Demonstration</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Toggle whale target testing */}
            <label className="flex items-start justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-all gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-300">Periodically Check Known On-Chain Whales (Live Demo)</div>
                <div className="text-[11px] text-slate-400 font-sans leading-tight">
                  Because random real addresses usually carry 0 balance, when checked in Live RPC mode, the engine will periodically inject known funded active addresses (e.g. Binance/Arbitrum vaults) so you experience authentic live &gt; 0.9 balance verifications!
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.includeWhaleTargets}
                onChange={(e) => onUpdateSettings({ includeWhaleTargets: e.target.checked })}
                className="w-5 h-5 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer shrink-0 mt-0.5"
              />
            </label>

            {/* Toggle auto-continue after hit */}
            <label className="flex items-start justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-all gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-200">Auto-Continue Loop After Hit</div>
                <div className="text-[11px] text-slate-400 font-sans leading-tight">
                  When a balance &gt; {settings.threshold} is discovered on-chain or in simulation, automatically log it to the vault and continue scanning without pausing.
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoContinueAfterHit}
                onChange={(e) => onUpdateSettings({ autoContinueAfterHit: e.target.checked })}
                className="w-5 h-5 rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer shrink-0 mt-0.5"
              />
            </label>
          </div>
        </div>

      </div>
    </div>
  );
};

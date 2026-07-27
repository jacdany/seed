import React from 'react';
import { ShieldCheck, Volume2, VolumeX, Activity, Cpu, Database, Wrench, Settings, Sparkles, RefreshCw, Globe, Radio } from 'lucide-react';
import { ScannerState, ScannerSettings } from '../types';
import { soundEngine } from '../utils/sound';
import { DEFAULT_RPC_NODES } from '../utils/rpc';

interface NavbarProps {
  scannerState: ScannerState;
  activeTab: 'scanner' | 'vault' | 'manual' | 'settings';
  setActiveTab: (tab: 'scanner' | 'vault' | 'manual' | 'settings') => void;
  foundCount: number;
  totalUsdFound: number;
  soundEnabled: boolean;
  setSoundEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  settings: ScannerSettings;
  onToggleRpcMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  scannerState,
  activeTab,
  setActiveTab,
  foundCount,
  totalUsdFound,
  soundEnabled,
  setSoundEnabled,
  settings,
  onToggleRpcMode,
}) => {
  const toggleSound = () => {
    const newState = !soundEnabled;
    soundEngine.setMuted(!newState);
    setSoundEnabled(newState);
    if (newState) {
      soundEngine.playValidatePass();
    }
  };

  const isLive = settings.rpcMode === 'live';
  const nodeInfo = DEFAULT_RPC_NODES[settings.coin] || DEFAULT_RPC_NODES.ETH;
  const currentRpcUrl = settings.customRpcUrls[settings.coin] || nodeInfo.url;

  const getStateBadge = () => {
    switch (scannerState) {
      case 'idle':
        return (
          <span className="flex items-center gap-2 px-3 py-1 bg-slate-800/80 text-slate-400 border border-slate-700 rounded-full text-xs font-mono uppercase font-semibold">
            <span className="w-2 h-2 rounded-full bg-slate-500 animate-pulse"></span>
            STANDBY / IDLE
          </span>
        );
      case 'paused':
        return (
          <span className="flex items-center gap-2 px-3 py-1 bg-amber-950/80 text-amber-400 border border-amber-600/50 rounded-full text-xs font-mono uppercase font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            PAUSED
          </span>
        );
      case 'hit_found':
        return (
          <span className="flex items-center gap-2 px-3 py-1 bg-emerald-950/90 text-emerald-400 border border-emerald-500 rounded-full text-xs font-mono uppercase font-semibold animate-pulse shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
            HIT FOUND (&gt;0.9)!
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-2 px-3 py-1 bg-cyan-950/80 text-cyan-400 border border-cyan-500/50 rounded-full text-xs font-mono uppercase font-semibold shadow-inner shadow-cyan-500/20">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            AUTO-LOOP ACTIVE
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Logo */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 p-[2px] shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Cpu className="w-5 h-5 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-wider bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent font-mono flex items-center gap-1.5">
                GENESIS PULSE <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">v4.5</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-sans tracking-tight">
                Automated Seed Validator &amp; Live Blockchain RPC Balance Checker
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => setActiveTab('scanner')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'scanner'
                  ? 'bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="w-4 h-4 text-cyan-400" />
              Auto-Scanner Loop
            </button>
            
            <button
              onClick={() => setActiveTab('vault')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'vault'
                  ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Database className="w-4 h-4 text-emerald-400" />
              Found Wallets (&gt;0.9)
              {foundCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-emerald-500 text-slate-950 rounded-full font-bold text-[11px]">
                  {foundCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('manual')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'manual'
                  ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Wrench className="w-4 h-4 text-purple-400" />
              Manual Tester
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'settings'
                  ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Settings className="w-4 h-4 text-amber-400" />
              RPC &amp; Settings
            </button>
          </nav>

          {/* Right Status & Quick Metrics */}
          <div className="flex items-center gap-3">
            {/* LIVE RPC vs SIMULATION Toggle Badge */}
            <button
              onClick={onToggleRpcMode}
              title={`Switch between Live On-Chain RPC requests and Local Sandbox Memory Simulation. Currently connected to: ${isLive ? currentRpcUrl : 'Local Sandbox Memory Simulation'}`}
              className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-extrabold border transition-all transform active:scale-95 ${
                isLive
                  ? 'bg-gradient-to-r from-emerald-950 to-cyan-950 text-emerald-400 border-emerald-500/50 hover:border-emerald-400 shadow-md shadow-emerald-500/10'
                  : 'bg-purple-950/80 text-purple-300 border-purple-500/50 hover:border-purple-400'
              }`}
            >
              {isLive ? (
                <>
                  <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
                  <span className="truncate max-w-[150px] font-bold">LIVE RPC: {nodeInfo.symbol}</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>SANDBOX SIM</span>
                </>
              )}
            </button>

            {getStateBadge()}

            {/* Quick Balance Counter */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-950 border border-slate-800">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-slate-400 leading-none">Vault Value</span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  ${totalUsdFound.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              title={soundEnabled ? 'Mute Audio Effects' : 'Unmute Audio Effects'}
              className={`p-2 rounded-lg border transition-colors ${
                soundEnabled
                  ? 'bg-cyan-950/60 border-cyan-600/50 text-cyan-400 hover:bg-cyan-900/50'
                  : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile bottom tabs */}
        <div className="md:hidden py-2 border-t border-slate-800 flex items-center justify-around">
          <button
            onClick={() => setActiveTab('scanner')}
            className={`text-xs px-2.5 py-1 rounded-md font-medium ${
              activeTab === 'scanner' ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400'
            }`}
          >
            Scanner
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1 ${
              activeTab === 'vault' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'
            }`}
          >
            Vault ({foundCount})
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`text-xs px-2.5 py-1 rounded-md font-medium ${
              activeTab === 'manual' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-400'
            }`}
          >
            Tester
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`text-xs px-2.5 py-1 rounded-md font-medium ${
              activeTab === 'settings' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
            }`}
          >
            RPC &amp; Settings
          </button>
        </div>
      </div>
    </header>
  );
};

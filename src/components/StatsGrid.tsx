import React from 'react';
import { Activity, CheckCircle, DollarSign, Wallet, RefreshCw, Zap, Server } from 'lucide-react';
import { ScannerStats, ScannerSettings } from '../types';

interface StatsGridProps {
  stats: ScannerStats;
  settings: ScannerSettings;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ stats, settings }) => {
  const isLive = settings.rpcMode === 'live';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
      {/* Total Scanned Cycles */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <span className="text-[11px] font-mono font-medium uppercase">Total Scan Cycles</span>
          <RefreshCw className="w-4 h-4 text-cyan-400" />
        </div>
        <div className="text-xl font-black text-slate-100 font-mono">
          {stats.totalCycles.toLocaleString()}
        </div>
        <div className="text-[10px] text-slate-500 font-mono mt-1 flex items-center gap-1">
          <Zap className="w-3 h-3 text-cyan-500" />
          {stats.scanRate} cycles/sec
        </div>
      </div>

      {/* RPC Mode & Latency */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <span className="text-[11px] font-mono font-medium uppercase">RPC Node Status</span>
          <Server className={`w-4 h-4 ${isLive ? 'text-emerald-400 animate-pulse' : 'text-purple-400'}`} />
        </div>
        <div className={`text-lg font-black font-mono truncate ${isLive ? 'text-emerald-400' : 'text-purple-300'}`}>
          {isLive ? `${settings.coin} ON-CHAIN` : 'SANDBOX SIM'}
        </div>
        <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-1">
          <span>Avg Latency:</span> <strong className="text-cyan-300">{Math.round(stats.avgLatencyMs || 0)}ms</strong>
        </div>
      </div>

      {/* Validated Seeds */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <span className="text-[11px] font-mono font-medium uppercase">Valid 12-Chars</span>
          <CheckCircle className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl font-black text-emerald-400 font-mono">
          {stats.validSeeds.toLocaleString()}
        </div>
        <div className="text-[10px] text-slate-500 font-mono mt-1">
          {stats.totalCycles > 0 ? `${Math.round((stats.validSeeds / stats.totalCycles) * 100)}% pass rate` : '0% pass rate'}
        </div>
      </div>

      {/* Rejected Seeds or Low Balances */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 shadow-md flex flex-col justify-between hover:border-slate-700 transition-all">
        <div className="flex items-center justify-between text-slate-400 mb-1.5">
          <span className="text-[11px] font-mono font-medium uppercase">Low (≤ {settings.threshold})</span>
          <Wallet className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xl font-black text-amber-400 font-mono">
          {stats.lowBalanceCount.toLocaleString()}
        </div>
        <div className="text-[10px] text-amber-400 font-mono mt-1 flex items-center gap-0.5">
          Auto-repeated queries
        </div>
      </div>

      {/* Hits found (> threshold) */}
      <div className="bg-gradient-to-tr from-emerald-950/80 to-slate-900 border border-emerald-500/50 rounded-xl p-3.5 shadow-lg shadow-emerald-500/5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-emerald-300 mb-1.5">
          <span className="text-[11px] font-mono font-bold uppercase">Hits (&gt; {settings.threshold})</span>
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
        </div>
        <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
          {stats.highBalanceCount.toLocaleString()}
        </div>
        <div className="text-[10px] text-emerald-300/80 font-mono mt-1 truncate">
          {stats.totalCoinsFound.toFixed(3)} {settings.coin} reserve
        </div>
      </div>

      {/* Total USD Valuation */}
      <div className="bg-gradient-to-tr from-indigo-950/80 to-slate-900 border border-indigo-500/40 rounded-xl p-3.5 shadow-lg shadow-indigo-500/5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-indigo-300 mb-1.5">
          <span className="text-[11px] font-mono font-bold uppercase">Total USD Value</span>
          <DollarSign className="w-4 h-4 text-indigo-400" />
        </div>
        <div className="text-xl font-black text-indigo-300 font-mono truncate">
          ${stats.totalUsdFound.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="text-[10px] text-indigo-300/80 font-mono mt-1">
          {isLive ? 'Real On-Chain Valuation' : 'Estimated exchange sim'}
        </div>
      </div>
    </div>
  );
};

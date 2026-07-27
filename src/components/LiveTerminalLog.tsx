import React, { useState } from 'react';
import { Terminal, Trash2, AlertTriangle, Sparkles, RefreshCw, Eye, Globe } from 'lucide-react';
import { LogEntry, ScannerSettings } from '../types';

interface LiveTerminalLogProps {
  logs: LogEntry[];
  onClearLogs: () => void;
  settings: ScannerSettings;
  onSelectVault: () => void;
}

export const LiveTerminalLog: React.FC<LiveTerminalLogProps> = ({
  logs,
  onClearLogs,
  settings,
  onSelectVault,
}) => {
  const [filter, setFilter] = useState<'all' | 'success' | 'warn' | 'info'>('all');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'all') return true;
    if (filter === 'success') return log.level === 'success';
    if (filter === 'warn') return log.level === 'warn' || (log.step === 'VALIDATE' && log.message.includes('Rejected'));
    if (filter === 'info') return log.level === 'info';
    return true;
  });

  const getStepIcon = (step: LogEntry['step'], level: LogEntry['level']) => {
    if (level === 'success') return <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    if (step === 'VALIDATE' && level === 'warn') return <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (step === 'WALLET_CHECK' || step === 'VERIFY') return <Globe className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    return <RefreshCw className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
  };

  const getStepBadge = (step: LogEntry['step']) => {
    switch (step) {
      case 'GENERATE':
        return <span className="px-1.5 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700 rounded text-[10px] font-mono">GEN-12</span>;
      case 'VALIDATE':
        return <span className="px-1.5 py-0.5 bg-blue-950 text-blue-300 border border-blue-700 rounded text-[10px] font-mono">VALIDATE</span>;
      case 'WALLET_CHECK':
        return <span className="px-1.5 py-0.5 bg-purple-950 text-purple-300 border border-purple-700 rounded text-[10px] font-mono">LIVE-RPC</span>;
      case 'VERIFY':
        return <span className="px-1.5 py-0.5 bg-amber-950 text-amber-300 border border-amber-700 rounded text-[10px] font-mono">VERIFY</span>;
      default:
        return <span className="px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono">INIT</span>;
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl font-mono flex flex-col h-[480px]">
      {/* Terminal Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          <span className="text-xs text-slate-300 font-bold uppercase flex items-center gap-1.5 ml-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Live Engine Event Log Stream ({logs.length})
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filters */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`px-2 py-0.5 rounded ${filter === 'all' ? 'bg-slate-800 text-slate-200 font-bold' : 'text-slate-500 hover:text-slate-300'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('success')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 ${filter === 'success' ? 'bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Hits (&gt;{settings.threshold})
            </button>
            <button
              onClick={() => setFilter('warn')}
              className={`px-2 py-0.5 rounded ${filter === 'warn' ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Low / Rejected
            </button>
          </div>

          {/* Clear logs */}
          <button
            onClick={onClearLogs}
            title="Clear Stream"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition-colors border border-slate-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Feed Display */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar text-xs">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 text-sm font-sans gap-2">
            <Terminal className="w-8 h-8 opacity-40 animate-pulse text-cyan-400" />
            <p>No activity recorded yet in this view.</p>
            <p className="text-xs text-slate-500">Press the <span className="text-cyan-400 font-bold">INIT AUTO-SCANNER</span> button to boot the engine!</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isSuccess = log.level === 'success';
            const isWarn = log.level === 'warn';

            return (
              <div
                key={log.id}
                className={`p-2.5 rounded-lg border transition-all flex items-start justify-between gap-3 ${
                  isSuccess
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-500/5'
                    : isWarn
                    ? 'bg-amber-950/20 border-amber-500/20 text-amber-300/90'
                    : 'bg-slate-950/70 border-slate-800/80 text-slate-300'
                }`}
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <span className="text-slate-500 text-[11px] shrink-0 font-bold mt-0.5">
                    [{log.timestamp}]
                  </span>
                  <div className="mt-0.5">{getStepIcon(log.step, log.level)}</div>
                  <div className="mt-0.5">{getStepBadge(log.step)}</div>
                  
                  <div className="break-all flex-1">
                    <span className={isSuccess ? 'font-bold text-emerald-300' : 'text-slate-300'}>
                      {log.message}
                    </span>

                    {log.latencyMs !== undefined && (
                      <span className="ml-2 inline-block px-1.5 py-0.2 bg-purple-950/80 text-purple-300 border border-purple-800 rounded font-bold text-[10px]">
                        RTT: {log.latencyMs}ms
                      </span>
                    )}

                    {log.seed && (
                      <span className="ml-2 inline-block px-1.5 py-0.5 bg-slate-900 text-cyan-300 border border-slate-800 rounded font-bold text-[11px]">
                        Key: {log.seed}
                      </span>
                    )}
                  </div>
                </div>

                {isSuccess && (
                  <button
                    onClick={onSelectVault}
                    className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded text-xs font-black shrink-0 transition-colors shadow-sm"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>VIEW</span>
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer bar */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span>Showing {filteredLogs.length} events</span>
        <span className="text-slate-400">
          Threshold Filter Condition: <strong className="text-emerald-400">Balance &gt; {settings.threshold} {settings.coin}</strong>
        </span>
      </div>
    </div>
  );
};

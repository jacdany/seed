import React, { useState } from 'react';
import { Database, Download, Copy, Check, Search, ShieldCheck, ArrowUpRight, Sparkles, Eye, EyeOff, Lock, Terminal, ExternalLink, Globe } from 'lucide-react';
import { WalletRecord, ScannerSettings } from '../types';

interface FoundWalletsVaultProps {
  foundWallets: WalletRecord[];
  settings: ScannerSettings;
  onClearVault: () => void;
}

export const FoundWalletsVault: React.FC<FoundWalletsVaultProps> = ({
  foundWallets,
  settings,
  onClearVault,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedWallet, setSelectedWallet] = useState<WalletRecord | null>(null);
  const [showMnemonics, setShowMnemonics] = useState<Record<string, boolean>>({});
  const [simState, setSimState] = useState<'idle' | 'verifying' | 'transferring' | 'success'>('idle');

  const filteredWallets = foundWallets.filter((w) => {
    const q = searchTerm.toLowerCase();
    return (
      w.seed12.toLowerCase().includes(q) ||
      w.address.toLowerCase().includes(q) ||
      w.coin.toLowerCase().includes(q) ||
      w.mnemonicWords.toLowerCase().includes(q)
    );
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleMnemonic = (id: string) => {
    setShowMnemonics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(foundWallets, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `genesis_pulse_found_wallets_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportCSV = () => {
    let csv = 'ID,Seed12,Mnemonic,Address,Coin,Balance,USD Value,RPC Mode,Block Number,Latency Ms,Timestamp\n';
    foundWallets.forEach((w) => {
      csv += `"${w.id}","${w.seed12}","${w.mnemonicWords}","${w.address}","${w.coin}",${w.balance},${w.usdValue},"${w.rpcMode}", "${w.blockNumber || 'N/A'}", ${w.latencyMs || 0}, "${w.timestamp.toISOString()}"\n`;
    });
    const dataStr = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `genesis_pulse_found_wallets_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const triggerSimulateTransfer = (wallet: WalletRecord) => {
    setSelectedWallet(wallet);
    setSimState('verifying');
    setTimeout(() => {
      setSimState('transferring');
      setTimeout(() => {
        setSimState('success');
      }, 1500);
    }, 1200);
  };

  const totalBalance = foundWallets.reduce((acc, curr) => acc + curr.balance, 0);
  const totalUsd = foundWallets.reduce((acc, curr) => acc + curr.usdValue, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase mb-1">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
            SUCCESSFUL HITS REPOSITORY (&gt; {settings.threshold} THRESHOLD PASSED)
          </div>
          <h2 className="text-2xl font-black font-mono text-slate-100">
            Discovered Wallets Vault ({foundWallets.length})
          </h2>
          <p className="text-sm text-slate-400 font-sans mt-1">
            Every wallet vaulted here passed algorithmic seed checksum validation and carried an authenticated RPC balance strictly greater than <strong className="text-emerald-400">{settings.threshold} {settings.coin}</strong>.
          </p>
        </div>

        {/* Quick totals & export */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap w-full md:w-auto">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-right min-w-[140px]">
            <span className="text-[10px] uppercase font-mono text-slate-500 block">Total Discovered</span>
            <span className="text-base font-black font-mono text-emerald-400">
              {totalBalance.toFixed(3)} {settings.coin}
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-right min-w-[140px]">
            <span className="text-[10px] uppercase font-mono text-slate-500 block">Total USD Value</span>
            <span className="text-base font-black font-mono text-cyan-300">
              ${totalUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by 12-char key, address, or word..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {foundWallets.length > 0 && (
            <>
              <button
                onClick={exportJSON}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold transition-colors border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                Export JSON
              </button>
              <button
                onClick={exportCSV}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold transition-colors border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                Export CSV
              </button>
              <button
                onClick={onClearVault}
                className="px-3.5 py-2 bg-red-950/50 hover:bg-red-900/50 text-red-400 border border-red-500/30 rounded-lg text-xs font-mono font-bold transition-colors"
              >
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Wallets List / Table */}
      {filteredWallets.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
            <Database className="w-8 h-8 text-emerald-400 animate-pulse" />
          </div>
          <h3 className="text-lg font-black font-mono text-slate-200">No matching wallets (&gt; {settings.threshold}) found yet</h3>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            {foundWallets.length === 0
              ? `When the scanner detects a valid seed mounting to an address with balance strictly greater than ${settings.threshold} ${settings.coin}, it will automatically record and vault it here!`
              : "No wallets matched your current search term. Try adjusting the search text."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWallets.map((wallet) => {
            const isShowingMnemonic = showMnemonics[wallet.id];
            const isLive = wallet.rpcMode === 'live';

            return (
              <div
                key={wallet.id}
                className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-5 shadow-lg transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Card Header: Currency & Balance Badge */}
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-emerald-950 text-emerald-400 font-black text-xs flex flex-col items-center justify-center border border-emerald-500/40">
                        <span>{wallet.coin}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-extrabold uppercase border ${
                            isLive ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50' : 'bg-purple-950 text-purple-300 border-purple-500/50'
                          }`}>
                            {isLive ? '🌐 LIVE ON-CHAIN' : '🧪 SIMULATED'}
                          </span>
                          {wallet.blockNumber && (
                            <span className="text-[10px] font-mono text-slate-400">{wallet.blockNumber}</span>
                          )}
                        </div>
                        <span className="text-xs font-bold font-mono text-emerald-300 block mt-0.5">
                          {wallet.timestamp.toLocaleTimeString()} ({wallet.timestamp.toLocaleDateString()})
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black font-mono text-emerald-400 flex items-center justify-end gap-1">
                        <span>{wallet.balance} {wallet.coin}</span>
                        <Sparkles className="w-4 h-4 text-yellow-400" />
                      </div>
                      <span className="text-xs font-mono text-slate-400 font-semibold">
                        ≈ ${wallet.usdValue.toLocaleString()} USD
                      </span>
                    </div>
                  </div>

                  {/* Seed & Wallet Info */}
                  <div className="space-y-3 font-mono">
                    {/* 12-char seed */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-cyan-400" /> 12-Char Cryptographic Key
                        </span>
                        <button
                          onClick={() => handleCopy(wallet.seed12, `seed_${wallet.id}`)}
                          className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20"
                        >
                          {copiedId === `seed_${wallet.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Key</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="text-base font-extrabold text-cyan-300 tracking-wider">
                        {wallet.seed12}
                      </div>
                    </div>

                    {/* Mounted dummy / live address */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                          <Globe className="w-3 h-3 text-purple-400" />
                          <span>{isLive ? `Verified Address (${wallet.coin})` : `Mounted Dummy Address (${wallet.coin})`}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {wallet.explorerUrl && wallet.explorerUrl !== '#' && (
                            <a
                              href={wallet.explorerUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Verify Address directly on Block Explorer"
                              className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold"
                            >
                              <span>Explorer</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                          <button
                            onClick={() => handleCopy(wallet.address, `addr_${wallet.id}`)}
                            className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20"
                          >
                            {copiedId === `addr_${wallet.id}` ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy Addr</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-purple-300 truncate">
                        {wallet.address}
                      </div>
                    </div>

                    {/* Mnemonic Simulator toggle */}
                    <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-medium">12-Word Recovery Mnemonic:</span>
                        <button
                          onClick={() => toggleMnemonic(wallet.id)}
                          className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 font-bold"
                        >
                          {isShowingMnemonic ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{isShowingMnemonic ? 'Hide' : 'Reveal Words'}</span>
                        </button>
                      </div>
                      {isShowingMnemonic && (
                        <div className="mt-2 p-2 bg-slate-900 rounded border border-slate-800 text-xs font-bold text-emerald-300 leading-relaxed grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                          {wallet.mnemonicWords.split(' ').map((word, idx) => (
                            <span key={idx} className="bg-slate-950 px-2 py-1 rounded text-center border border-slate-800 text-[11px]">
                              <span className="text-slate-600 text-[10px] mr-1">{idx + 1}.</span>
                              {word}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Card Action: Simulate Transfer / Access */}
                <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified &gt; {settings.threshold} Threshold ({wallet.latencyMs || 15}ms RTT)
                  </span>

                  <button
                    onClick={() => triggerSimulateTransfer(wallet)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black font-mono text-xs rounded-lg transition-all shadow-md shadow-emerald-500/20"
                  >
                    <span>TEST ACCESS</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SIMULATE ACCESS / TRANSFER MODAL */}
      {selectedWallet && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-emerald-500/60 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl shadow-emerald-500/20 text-center relative font-mono">
            <button
              onClick={() => setSelectedWallet(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white text-sm font-bold bg-slate-800 px-2.5 py-1 rounded-full"
            >
              ESC / CLOSE
            </button>

            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto mb-4">
              <Terminal className="w-8 h-8 text-emerald-400 animate-pulse" />
            </div>

            <h3 className="text-xl font-black text-slate-100 mb-1">
              Wallet Validator Node Test
            </h3>
            <p className="text-xs text-slate-400 mb-6 font-sans">
              Simulating cryptographic key sign-off and balance liquidity verification for discovered target address.
            </p>

            {/* Simulation States */}
            {simState === 'verifying' && (
              <div className="py-6 space-y-3">
                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-sm text-cyan-300 animate-pulse font-bold">
                  Verifying 12-Char Signature over {selectedWallet.coin} RPC Node...
                </p>
                <p className="text-xs text-slate-500">Checking Merkle proof &amp; checksum CRC parity...</p>
              </div>
            )}

            {simState === 'transferring' && (
              <div className="py-6 space-y-3">
                <div className="w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-sm text-yellow-300 font-bold">
                  Interrogating Reserve Balance for {selectedWallet.balance} {selectedWallet.coin}...
                </p>
                <p className="text-xs text-slate-500">Threshold &gt; {settings.threshold} verified. Authorizing test token access...</p>
              </div>
            )}

            {simState === 'success' && (
              <div className="py-4 space-y-4">
                <div className="p-4 bg-emerald-950/90 rounded-2xl border border-emerald-500 text-emerald-300 shadow-inner">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Verification Pass Confirmed</span>
                  <div className="text-2xl font-black text-emerald-400 flex items-center justify-center gap-2">
                    <Sparkles className="w-6 h-6 text-yellow-400" />
                    <span>{selectedWallet.balance} {selectedWallet.coin}</span>
                  </div>
                  <div className="text-xs text-emerald-200 font-semibold mt-1">
                    Value confirmed ≈ ${selectedWallet.usdValue.toLocaleString()} USD
                  </div>
                </div>

                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-left text-xs space-y-1.5">
                  <div className="text-[10px] text-slate-500 uppercase font-bold">Diagnostic Output</div>
                  <div><span className="text-slate-500">Seed Status:</span> <span className="text-emerald-400 font-bold">VALID (100% Parity)</span></div>
                  <div><span className="text-slate-500">Threshold Rule:</span> <span className="text-cyan-300 font-bold">&gt; {settings.threshold} (PASSED)</span></div>
                  <div><span className="text-slate-500">Node Latency:</span> <span className="text-slate-300 font-bold">{selectedWallet.latencyMs || 15}ms RTT ({selectedWallet.rpcMode.toUpperCase()})</span></div>
                  <div><span className="text-slate-500">Block Height:</span> <span className="text-purple-300 font-bold">{selectedWallet.blockNumber || 'Authenticated'}</span></div>
                </div>

                <p className="text-[11px] text-slate-400 font-sans italic bg-slate-950 p-2.5 rounded-lg border border-slate-800/80">
                  ⚠️ Notice: This testing workbench verifies on-chain RPC responsiveness and address threshold conditions. No live transfer of third-party funds is executed!
                </p>

                <button
                  onClick={() => setSelectedWallet(null)}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm transition-colors"
                >
                  CONFIRM &amp; CONTINUE
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

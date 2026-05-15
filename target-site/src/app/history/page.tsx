'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, CheckCircle, XCircle, Loader2, Calendar, Globe, ExternalLink, ChevronRight, Search, Filter, Trash2, Bug, Sparkles, FileText, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import toast, { Toaster } from 'react-hot-toast';
import { RefreshCw } from 'lucide-react';

export default function HistoryPage() {
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showFailedOnly, setShowFailedOnly] = useState(false);

  const deleteRun = async (id: string) => {
    if (!confirm("Are you sure you want to delete this mission?")) return;
    
    try {
      const res = await fetch(`/api/runs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchRuns();
      }
    } catch (e) {
      console.error("Failed to delete run", e);
    }
  };

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/runs');
      if (res.ok) {
        const data = await res.json();
        setRuns(data);
        toast.success("Telemetry Synced");
      }
    } catch (e) {
      console.error("Failed to fetch history", e);
      toast.error("Sync Failed");
    } finally {
      setIsSyncing(false);
      setLoading(false);
    }
  };

  const filteredRuns = runs.filter(run => {
    const matchesSearch = (run.targetUrl || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                         (run.goal || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = showFailedOnly ? (run.status || '').toLowerCase() === 'failed' : true;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex min-h-screen bg-background text-on-background font-sans selection:bg-primary/30 overflow-x-hidden">
      <Toaster position="top-right" />
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Global Top App Bar */}
        <header className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-outline/20 z-[60] flex items-center justify-between px-8">
          <BrandHeader />
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </header>
        {/* Decorative Background Effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#ea580c]/5 rounded-full blur-[120px] -z-10 animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#ea580c]/3 rounded-full blur-[100px] -z-10" />

        {/* Header Section */}
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-primary/10 text-primary rounded-2xl border border-primary/20 shadow-[0_0_20px_rgba(234,88,12,0.1)]">
              <History className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-on-surface mb-1">Mission <span className="text-primary italic">Archive.</span></h1>
              <p className="text-on-surface-variant/60 text-sm font-code-sm">DECRYPTING HISTORICAL TELEMETRY STREAMS</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-low border border-outline/20 rounded-full text-[10px] font-bold uppercase tracking-widest text-primary/80">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                {runs.length} Runs Logged
             </div>
          </div>
        </header>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Filter by URL or Objective..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low border border-outline/20 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface placeholder:text-on-surface-variant/40 shadow-inner"
            />
          </div>
          <div className="flex gap-2">
             <button 
              onClick={() => {
                const newState = !showFailedOnly;
                setShowFailedOnly(newState);
                toast(newState ? "Filtering Failed Missions" : "Showing All Missions", {
                  icon: newState ? '🔍' : '📋',
                  style: {
                    borderRadius: '10px',
                    background: '#121314',
                    color: '#fff',
                    border: '1px border-outline/20'
                  },
                });
              }}
              className={`px-6 py-4 border rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${showFailedOnly ? 'bg-rose-500/10 border-rose-500 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.1)]' : 'bg-surface-container-low border-outline/20 text-on-surface-variant hover:border-primary/30 hover:text-on-surface'}`}
             >
               <Filter className={`w-4 h-4 ${showFailedOnly ? 'text-rose-500' : 'text-primary/60'}`} /> 
               {showFailedOnly ? 'Showing Failed' : 'Filter Failed'}
             </button>
             <button 
              onClick={fetchRuns} 
              disabled={isSyncing}
              className="px-6 py-4 bg-surface-container-low border border-outline/20 rounded-2xl text-xs font-bold text-on-surface-variant hover:border-primary/30 hover:text-on-surface transition-all shadow-sm disabled:opacity-50 flex items-center gap-2"
             >
               <RefreshCw className={`w-4 h-4 text-primary/60 ${isSyncing ? 'animate-spin' : ''}`} />
               {isSyncing ? 'Syncing...' : 'Sync Data'}
             </button>
          </div>
        </div>

        {/* History List */}
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {loading ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32 opacity-30"
              >
                <Loader2 className="w-12 h-12 animate-spin mb-4 text-primary" />
                <p className="font-code-sm text-xs uppercase tracking-[0.3em]">Decoding Archive...</p>
              </motion.div>
            ) : filteredRuns.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel py-32 flex flex-col items-center justify-center text-on-surface-variant/40"
              >
                <History className="w-20 h-20 mb-6 opacity-10" />
                <p className="font-bold text-xl text-on-surface-variant/60">No Telemetry Found</p>
                <p className="text-sm">Initiate a new mission to populate the archive.</p>
              </motion.div>
            ) : (
              filteredRuns.map((run, idx) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.03, type: 'spring', damping: 20, stiffness: 100 }}
                  key={run.id}
                  className="glass-card group p-6 hover:shadow-[0_0_40px_rgba(234,88,12,0.05)] transition-all relative overflow-hidden"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    {/* Mission Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-4 mb-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${
                          run.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          run.status === 'failed' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                          'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {run.status}
                        </span>
                        <div className="flex items-center gap-2 text-on-surface-variant/40 font-code-sm text-[10px]">
                          <Clock className="w-3 h-3" />
                          {new Date(run.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4 mb-2">
                        <div className="mt-1.5 p-2 bg-surface-container-low rounded-lg border border-outline/20 text-primary/60 group-hover:text-primary transition-colors">
                          <Globe className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-on-surface text-lg truncate group-hover:text-primary transition-colors">{run.targetUrl}</h3>
                          <p className="text-on-surface-variant/60 text-sm line-clamp-1 italic mt-1 font-serif">
                            "{run.goal}"
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 shrink-0">
                      {(run.bugReport || run.reason) && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const el = document.getElementById(`report-${run.id}`);
                            if (el) el.classList.toggle('hidden');
                          }}
                          className="flex items-center gap-2 px-5 py-3 rounded-xl text-[11px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 transition-all shadow-lg active:scale-95"
                        >
                          <Bug className="w-4 h-4" /> Analyze
                        </button>
                      )}
                      
                      <Link 
                        href={`/report/${run.id}`}
                        className="flex items-center gap-2 px-5 py-3 bg-surface-container-low border border-outline/20 text-on-surface rounded-xl text-[11px] font-black uppercase tracking-wider hover:bg-surface-container-highest transition-all shadow-md active:scale-95"
                      >
                        <FileText className="w-4 h-4 text-primary" /> Report
                      </Link>
                      
                      <Link 
                        href={`/autopilot?replay=${run.id}`}
                        className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-xl text-[11px] font-black uppercase tracking-wider hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(234,88,12,0.2)] active:scale-95"
                      >
                        Replay <ChevronRight className="w-4 h-4" />
                      </Link>
                      
                      <button 
                        onClick={() => deleteRun(run.id)}
                        className="p-3 bg-surface-container-low border border-outline/20 rounded-xl text-on-surface-variant/30 hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/5 transition-all shadow-sm active:scale-90"
                        title="Delete Stream"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable AI Report */}
                  {(run.bugReport || run.reason) && (
                    <div id={`report-${run.id}`} className="mt-8 p-6 bg-[#1a1212] border border-rose-500/20 rounded-2xl hidden animate-in slide-in-from-top-4 duration-500 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5">
                        <Bug className="w-20 h-20 text-rose-500" />
                      </div>
                      <div className="flex items-center gap-3 text-rose-400 font-bold text-[10px] uppercase tracking-[0.3em] mb-4 relative z-10">
                        <Sparkles className="w-4 h-4 animate-pulse" /> AI Diagnostic Neural Dump
                      </div>
                      <div className="text-rose-100/80 text-sm leading-relaxed whitespace-pre-wrap font-mono relative z-10 pl-4 border-l-2 border-rose-500/30">
                        {run.bugReport || run.reason}
                      </div>
                    </div>
                  )}

                  {/* Subtle Status Indicator Line */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                    run.status === 'success' ? 'bg-emerald-500' :
                    run.status === 'failed' ? 'bg-rose-500' :
                    'bg-amber-500'
                  } opacity-40`} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="py-12 border-t border-outline/20 mt-20 flex flex-col md:flex-row justify-between items-center gap-6 text-on-surface-variant/30 font-code-sm text-[10px] uppercase tracking-[0.2em]">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
            Neural Archive Synced
          </div>
          <p>&copy; 2026 QA Autopilot • Mission Intelligence Systems</p>
          <div className="flex gap-6">
            <span className="hover:text-primary transition-colors cursor-help">Security protocol v4.2</span>
            <span className="hover:text-primary transition-colors cursor-help">Latency 12ms</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

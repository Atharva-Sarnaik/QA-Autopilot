'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Plus, 
  Activity, 
  Zap, 
  Timer, 
  Search, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Trash2, 
  Play, 
  StopCircle,
  Globe,
  BrainCircuit,
  Settings
} from 'lucide-react';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { useSidebar } from '@/components/SidebarProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

export default function SentinelHub() {
  const { isSwarmMode, setIsSwarmMode } = useSidebar();
  const [swarmUrls, setSwarmUrls] = useState('');
  const [sentinels, setSentinels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSentinel, setNewSentinel] = useState({
    name: '',
    targetUrl: '',
    goal: '',
    interval: '60'
  });

  const fetchSentinels = async () => {
    try {
      const res = await fetch('/api/sentinels');
      if (res.ok) {
        const data = await res.json();
        setSentinels(data);
      }
    } catch (err) {
      toast.error("Failed to sync with Sentinel network");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSentinels();
    const interval = setInterval(fetchSentinels, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAddSentinel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isSwarmMode) {
        const urls = swarmUrls.split('\n').filter(u => u.trim() !== '');
        if (urls.length === 0) {
          toast.error("No target URLs provided for swarm");
          return;
        }

        toast.loading(`Deploying swarm of ${urls.length} sentinels...`, { id: 'swarm-deploy' });
        
        for (const url of urls) {
          await fetch('/api/sentinels', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...newSentinel,
              targetUrl: url.trim(),
              name: `${newSentinel.name} [${new URL(url.trim()).hostname}]`
            })
          });
        }
        
        toast.success(`Swarm of ${urls.length} sentinels deployed`, { id: 'swarm-deploy' });
      } else {
        const res = await fetch('/api/sentinels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSentinel)
        });
        if (res.ok) {
          toast.success("Sentinel deployed successfully");
        }
      }
      
      setShowAddModal(false);
      setNewSentinel({ name: '', targetUrl: '', goal: '', interval: '60' });
      setSwarmUrls('');
      fetchSentinels();
    } catch (err) {
      toast.error("Deployment failure");
    }
  };

  const toggleSentinel = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch('/api/sentinels', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive })
      });
      if (res.ok) {
        toast.success(isActive ? "Sentinel activated" : "Sentinel standby");
        fetchSentinels();
      }
    } catch (err) {
      toast.error("Handshake error");
    }
  };

  const deleteSentinel = async (id: string) => {
    if (!confirm("Are you sure you want to decommission this Sentinel?")) return;
    
    try {
      const res = await fetch(`/api/sentinels?id=${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        toast.success("Sentinel decommissioned");
        fetchSentinels();
      }
    } catch (err) {
      toast.error("Deletion failure");
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-on-background font-sans selection:bg-primary/30 overflow-x-hidden">
      <Toaster position="top-right" />
      <Sidebar />
      
      <main className="flex-1 p-8 min-h-screen relative overflow-y-auto pt-24">
        {/* Global Top App Bar */}
        <header className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-outline/20 z-[60] flex items-center justify-between px-8">
          <div className="flex items-center gap-8">
            <BrandHeader />
            <div className="h-6 w-px bg-outline/20 mx-2 hidden md:block" />
            <div className="flex items-center gap-4">
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${!isSwarmMode ? 'text-primary' : 'text-on-surface-variant/40'}`}>Solo Watch</span>
              <button 
                onClick={() => setIsSwarmMode(!isSwarmMode)}
                className={`w-12 h-6 rounded-full transition-all duration-300 relative ${isSwarmMode ? 'bg-primary' : 'bg-surface-container-highest border border-outline/20'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-sm ${isSwarmMode ? 'left-7' : 'left-1'}`} />
              </button>
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${isSwarmMode ? 'text-primary' : 'text-on-surface-variant/40'}`}>Swarm Protocol</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] font-black text-primary uppercase tracking-widest">Global Watch Active</span>
            </div>
            <button 
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 bg-primary text-black font-black px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-primary/20"
            >
              <Plus className="w-4 h-4" /> Deploy Sentinel
            </button>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
          {/* Hero Section */}
          <section className="glass-panel p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1.5 h-full bg-primary opacity-50" />
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 relative z-10 w-full">
              <div className="flex-[2] min-w-[300px] space-y-4">
                <h1 className="text-4xl font-black tracking-tighter uppercase text-on-surface flex items-center gap-4">
                  <Shield className="w-10 h-10 text-primary shadow-[0_0_20px_rgba(234,88,12,0.3)]" /> Sentinel Hub
                </h1>
                <p className="text-on-surface-variant/70 text-sm leading-relaxed font-medium max-w-2xl">
                  Managing your autonomous 24/7 observation network. These agents constantly monitor your digital assets for anomalies, broken links, and performance degradation.
                </p>
              </div>
              
              <div className="flex flex-1 gap-4 justify-end shrink-0">
                <div className="p-6 bg-surface-container-low border border-outline/10 rounded-2xl min-w-[160px] shadow-inner">
                  <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-widest mb-2">Active Sentinels</p>
                  <p className="text-3xl font-black text-primary">{sentinels.filter(s => s.isActive).length}</p>
                </div>
                <div className="p-6 bg-surface-container-low border border-outline/10 rounded-2xl min-w-[160px] shadow-inner">
                  <p className="text-[9px] font-black text-on-surface-variant/40 uppercase tracking-widest mb-2">Health Score</p>
                  <p className="text-3xl font-black text-emerald-400">98.4%</p>
                </div>
              </div>
            </div>
          </section>

          {/* Grid of Sentinels */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sentinels.map((sentinel) => (
              <div key={sentinel.id} className={`glass-card p-6 border-l-4 transition-all hover:scale-[1.02] ${sentinel.isActive ? 'border-primary' : 'border-outline/20 opacity-60'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <BrainCircuit className={`w-5 h-5 ${sentinel.isActive ? 'text-primary' : 'text-on-surface-variant'}`} />
                  </div>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => toggleSentinel(sentinel.id, !sentinel.isActive)}
                      className={`p-2 rounded-full transition-colors ${sentinel.isActive ? 'text-emerald-400 bg-emerald-400/10' : 'text-on-surface-variant bg-white/5'}`}
                      title={sentinel.isActive ? "Pause Monitor" : "Resume Monitor"}
                    >
                      {sentinel.isActive ? <Play className="w-4 h-4 fill-current" /> : <StopCircle className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => deleteSentinel(sentinel.id)}
                      className="p-2 rounded-full text-on-surface-variant hover:text-rose-400 hover:bg-rose-400/10 transition-colors"
                      title="Decommission Sentinel"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-black tracking-tight text-on-surface mb-1">{sentinel.name}</h3>
                <div className="flex items-center gap-2 text-[10px] text-on-surface-variant/60 font-code mb-4">
                  <Globe className="w-3 h-3" /> {new URL(sentinel.targetUrl).hostname}
                </div>

                <div className="p-3 bg-surface-container-low rounded-xl border border-outline/10 mb-4">
                  <p className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1">Objective</p>
                  <p className="text-xs text-on-surface leading-snug line-clamp-2">"{sentinel.goal}"</p>
                </div>

                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <Timer className="w-3.5 h-3.5 text-on-surface-variant/40" />
                    <span>Every {sentinel.interval} Min</span>
                  </div>
                  <div className={`px-2 py-0.5 rounded-full border ${sentinel.status === 'healthy' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                    {sentinel.status}
                  </div>
                </div>

                {sentinel.lastRunAt && (
                  <div className="mt-4 pt-4 border-t border-outline/10 flex items-center justify-between">
                    <span className="text-[9px] text-on-surface-variant/40 font-black uppercase tracking-widest">Last Intel: {new Date(sentinel.lastRunAt).toLocaleTimeString()}</span>
                    <Link href="/analytics" className="text-[9px] text-primary hover:underline font-black uppercase tracking-widest">View History</Link>
                  </div>
                )}
              </div>
            ))}

            {/* Add Sentinel Placeholder Card */}
            {!isLoading && (
              <button 
                onClick={() => setShowAddModal(true)}
                className="glass-card p-8 border-2 border-dashed border-outline/20 hover:border-primary/40 hover:bg-primary/5 transition-all group flex flex-col items-center justify-center gap-4 text-on-surface-variant min-h-[280px]"
              >
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-outline/30 flex items-center justify-center group-hover:scale-110 group-hover:border-primary/50 transition-all">
                  <Plus className="w-6 h-6 group-hover:text-primary transition-colors" />
                </div>
                <div className="text-center">
                  <p className="font-black uppercase tracking-widest text-[10px] group-hover:text-primary transition-colors">Deploy New Agent</p>
                  <p className="text-[9px] opacity-40 mt-1 font-medium">Establish a new observation link</p>
                </div>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Add Sentinel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-surface border border-outline/20 rounded-3xl w-full max-w-[500px] min-w-[320px] p-8 md:p-10 shadow-2xl relative overflow-hidden flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
            
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-black tracking-tighter uppercase mb-1 flex items-center gap-3 text-on-surface">
                  <Zap className="w-6 h-6 text-primary fill-current" /> Deploy Sentinel
                </h2>
                <p className="text-on-surface-variant/60 text-[10px] uppercase tracking-wider font-bold">Establish a 24/7 observation link</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <label className="text-[8px] font-black uppercase tracking-widest text-on-surface-variant/40">Operation Mode</label>
                <div className="flex items-center gap-3 bg-white/5 p-1.5 rounded-full border border-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsSwarmMode(false)}
                    className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all ${!isSwarmMode ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-on-surface-variant/40'}`}
                  >
                    Solo
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsSwarmMode(true)}
                    className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all ${isSwarmMode ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-on-surface-variant/40'}`}
                  >
                    Swarm
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleAddSentinel} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40">Monitor Name</label>
                <input 
                  required
                  value={newSentinel.name}
                  onChange={e => setNewSentinel({...newSentinel, name: e.target.value})}
                  placeholder="e.g., Checkout Flow Watchman"
                  className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none transition-all block"
                />
              </div>

              {!isSwarmMode ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40">Target Vector (URL)</label>
                  <input 
                    required
                    type="url"
                    value={newSentinel.targetUrl}
                    onChange={e => setNewSentinel({...newSentinel, targetUrl: e.target.value})}
                    placeholder="https://staging.app.com"
                    className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none transition-all block"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40 flex justify-between">
                    Swarm Target Vectors
                    <span className="text-[8px] opacity-40 italic">One URL per line</span>
                  </label>
                  <textarea 
                    required
                    value={swarmUrls}
                    onChange={e => setSwarmUrls(e.target.value)}
                    placeholder="https://site-a.com&#10;https://site-b.com"
                    className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none transition-all h-24 resize-none block font-code-sm"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40">Observation Goal</label>
                <textarea 
                  required
                  value={newSentinel.goal}
                  onChange={e => setNewSentinel({...newSentinel, goal: e.target.value})}
                  placeholder="Analyze the page for broken elements..."
                  className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-4 py-4 text-sm focus:border-primary/50 outline-none transition-all h-24 resize-none block"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40">Heartbeat Interval</label>
                  <select 
                    value={newSentinel.interval}
                    onChange={e => setNewSentinel({...newSentinel, interval: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-4 py-3 text-sm focus:border-primary/50 outline-none appearance-none block cursor-pointer"
                  >
                    <option value="5">Every 5 Minutes</option>
                    <option value="15">Every 15 Minutes</option>
                    <option value="60">Every Hour</option>
                    <option value="720">Every 12 Hours</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button 
                    type="submit"
                    className="w-full h-[46px] bg-primary text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
                  >
                    Confirm Deployment
                  </button>
                </div>
              </div>
            </form>
            
            <button 
              onClick={() => setShowAddModal(false)}
              className="mt-6 w-full text-[9px] font-black uppercase tracking-widest text-on-surface-variant/60 hover:text-on-surface transition-colors"
            >
              Cancel Operation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

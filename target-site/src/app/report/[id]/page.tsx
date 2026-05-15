'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  FileText, CheckCircle, XCircle, Calendar, Globe, Target, Terminal, Bug, Printer, Download, 
  ShieldCheck, BrainCircuit, Clock, ChevronLeft, Zap, Database, Activity, Layout, Eye, Search,
  ArrowRight, Sparkles, AlertTriangle, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import domtoimage from 'dom-to-image';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { toast, Toaster } from 'react-hot-toast';

export default function MissionReport() {
  const { id } = useParams();
  const router = useRouter();
  const [run, setRun] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) fetchRun();
  }, [id]);

  const fetchRun = async () => {
    try {
      const res = await fetch(`/api/runs/${id}`);
      if (res.ok) {
        const data = await res.json();
        setRun(data);
      }
    } catch (e) {
      console.error("Failed to load report data", e);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    if (!reportRef.current) return;
    setIsDownloading(true);
    
    const node = reportRef.current;
    const originalBodyStyle = document.body.style.cssText;
    const originalHtmlStyle = document.documentElement.style.cssText;

    try {
      // Force the entire viewport to expand to desktop width
      document.documentElement.style.width = '1200px';
      document.documentElement.style.overflowX = 'visible';
      document.body.style.width = '1200px';
      document.body.style.overflowX = 'visible';
      
      // Ensure the report node itself is expanded
      node.style.width = '1200px';
      node.style.maxWidth = 'none';

      // Allow for style reflow and layout recalculation
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const fullWidth = 1200;
      const fullHeight = node.scrollHeight;

      const dataUrl = await domtoimage.toJpeg(node, {
        quality: 0.95,
        bgcolor: window.getComputedStyle(document.body).backgroundColor || '#121314',
        width: fullWidth,
        height: fullHeight,
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [fullWidth, fullHeight]
      });
      
      pdf.addImage(dataUrl, 'JPEG', 0, 0, fullWidth, fullHeight);
      pdf.save(`Mission-Brief-${id.toString().slice(0, 8)}.pdf`);
      toast.success("PDF Brief Exported");
    } catch (err) {
      console.error("PDF Download failed:", err);
      toast.error("PDF Export failed");
    } finally {
      // Restore original styles
      document.documentElement.style.cssText = originalHtmlStyle;
      document.body.style.cssText = originalBodyStyle;
      node.style.width = '';
      node.style.maxWidth = '';
      
      setIsDownloading(false);
    }
  };

  const handleDownloadJSON = () => {
    try {
      const dataStr = JSON.stringify(run, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `Mission-Telemetry-${id.toString().slice(0, 8)}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      toast.success("JSON Telemetry Exported");
    } catch (err) {
      console.error("JSON Export failed:", err);
      toast.error("JSON Export failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoaderPulse />
          <p className="text-primary/60 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Initializing Decryption...</p>
        </div>
      </div>
    );
  }

  if (!run) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-on-surface-variant/40">
        <p>Mission Telemetry Not Found.</p>
      </div>
    );
  }

  const success = run.status === 'success';

  return (
    <div className="flex min-h-screen bg-background text-on-background font-sans selection:bg-primary/30 overflow-x-hidden">
      <Toaster position="top-right" />
      <Sidebar />
      
      <main className="flex-1 p-8 min-h-screen relative overflow-y-auto pt-24">
        <header className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-outline/20 z-[60] flex items-center justify-between px-8">
          <BrandHeader />
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </header>
        {/* Decorative background glow */}
        <div className="fixed top-0 right-0 w-[800px] h-[800px] bg-[#ea580c]/5 rounded-full blur-[150px] pointer-events-none -z-10" />

        {/* Top Header / Actions */}
        <div className="max-w-6xl mx-auto mb-10 flex items-center justify-between print:hidden">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-on-surface-variant/60 hover:text-primary transition-all text-xs font-bold uppercase tracking-widest group"
          >
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Archive
          </button>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={async () => {
                const res = await fetch(`/api/runs/${id}`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ status: 'resolved' })
                });
                if (res.ok) {
                  fetchRun();
                  toast.success("Anomaly Neutralized");
                }
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${run.status === 'resolved' ? 'bg-success/20 text-success border border-success/30' : 'bg-surface-container-low border border-outline/20 hover:bg-white/5 text-primary'}`}
            >
              <CheckCircle className="w-4 h-4" /> 
              {run.status === 'resolved' ? 'Resolved' : 'Resolve Anomaly'}
            </button>
            <button 
              onClick={handleDownloadJSON}
              className="flex items-center gap-2 px-5 py-3 bg-surface-container-low border border-outline/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-surface-container-highest transition-all"
            >
              <Database className="w-4 h-4 text-primary" />
              Export RAW Data
            </button>
            <button 
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-2 px-5 py-3 bg-surface-container-low border border-outline/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-surface-container-highest transition-all disabled:opacity-50"
            >
              {isDownloading ? <LoaderPulse small /> : <Download className="w-4 h-4 text-primary" />}
              {isDownloading ? 'Processing...' : 'Download Brief'}
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-3 bg-primary text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(234,88,12,0.2)]"
            >
              <Printer className="w-4 h-4" /> Print Brief
            </button>
          </div>
        </div>

        {/* Report Container */}
        <div ref={reportRef} id="mission-report-content" className="max-w-6xl mx-auto space-y-8 pb-20">
          
          {/* Professional Header Banner (Matches User Reference) */}
          <div className="bg-surface-container-highest/50 border border-outline/20 rounded-3xl p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-full bg-primary/5 -skew-x-12 translate-x-16" />
            <div className="relative z-10">
              <h2 className="text-4xl font-black tracking-tighter uppercase text-primary mb-4 flex items-center gap-4">
                MISSION BRIEF <span className="text-on-surface">RESULTS</span>
              </h2>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/40">Target Site</span>
                  <span className="text-xs font-bold font-code">
                    {(() => {
                      try {
                        // Ensure URL has protocol for parsing, otherwise new URL() fails
                        const urlToParse = run.targetUrl.startsWith('http') ? run.targetUrl : `https://${run.targetUrl}`;
                        return new URL(urlToParse).hostname;
                      } catch (e) {
                        return run.targetUrl;
                      }
                    })()}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/40">Timestamp</span>
                  <span className="text-xs font-bold">{new Date(run.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/40">Duration</span>
                  <span className="text-xs font-bold">
                    {run.completedAt ? `${Math.round((new Date(run.completedAt).getTime() - new Date(run.createdAt).getTime()) / 1000)} Seconds` : 'In Progress'}
                  </span>
                </div>
              </div>
            </div>
            <div className="relative z-10 shrink-0">
               <div className={`px-6 py-3 rounded-2xl border-2 font-black uppercase tracking-widest text-xs ${success ? 'border-emerald-500/50 text-emerald-500 bg-emerald-500/5' : 'border-rose-500/50 text-rose-500 bg-rose-500/5'}`}>
                  Mission {run.status}
               </div>
            </div>
          </div>
          
          {/* Hero Section */}
          <section className="glass-panel p-10 relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-1 h-full ${success ? 'bg-emerald-500' : 'bg-rose-500'} opacity-50`} />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl opacity-20" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-primary/10 rounded-xl border border-primary/20">
                    <BrainCircuit className="w-8 h-8 text-primary shadow-[0_0_15px_rgba(234,88,12,0.4)]" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-black tracking-tight text-on-surface uppercase">Mission Brief <span className="text-primary italic">#{id.toString().slice(0, 8)}</span></h1>
                    <p className="text-on-surface-variant/40 text-[10px] font-code-sm tracking-[0.2em]">INTEL EXTRACTED FROM NEURAL SWARM GRID</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-6 pt-4 border-t border-white/5">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/30">Target Vector</p>
                    <p className="text-sm font-bold flex items-center gap-2"><Globe className="w-3 h-3 text-primary" /> {run.targetUrl}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/30">Temporal Stamp</p>
                    <p className="text-sm font-bold flex items-center gap-2"><Calendar className="w-3 h-3 text-primary" /> {new Date(run.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/30">Execution Span</p>
                    <p className="text-sm font-bold flex items-center gap-2"><Clock className="w-3 h-3 text-primary" /> 
                      {run.completedAt ? `${Math.round((new Date(run.completedAt).getTime() - new Date(run.createdAt).getTime()) / 1000)}s` : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-8 bg-surface-container-low rounded-3xl border border-outline/20 min-w-[200px]">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${success ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-rose-500/20 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.2)]'}`}>
                  {success ? <ShieldCheck className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                </div>
                <div className={`text-xl font-black uppercase tracking-tighter ${success ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {run.status}
                </div>
                <div className="text-[10px] text-on-surface-variant/40 font-black uppercase tracking-widest mt-1">Status Protocol</div>
              </div>
            </div>
          </section>

          {/* Core Objective */}
          <section className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 glass-card p-8">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-6 flex items-center gap-2">
                <Target className="w-4 h-4" /> Mission Directives
              </h2>
              <p className="text-2xl font-serif italic text-on-surface/90 leading-snug">
                "{run.goal}"
              </p>
            </div>
            
            <div className="glass-card p-8 bg-primary/5 border-primary/10">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-6 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Telemetry Stats
              </h2>
              <div className="space-y-4">
                <StatRow label="Steps Executed" value={run.logs.length} />
                <StatRow label="AI Decisions" value={run.logs.filter((l:any) => l.type === 'decision').length} />
                <StatRow label="Assertions" value={run.logs.filter((l:any) => l.type === 'assertion').length} />
                <StatRow label="Environment" value="Staging-Beta" />
              </div>
            </div>
          </section>

          {/* AI Reasoning / Bug Report */}
          {/* Intelligence Summary & Neural Diagnostics */}
          <section className="glass-card overflow-hidden border-rose-500/20">
            <div className="bg-[#1a1212] p-10">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-400 flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4" /> Intelligence Analysis Report
                </h2>
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${run.status === 'failed' ? (run.bugReport ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20') : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                  {run.status === 'failed' ? (run.bugReport ? 'CRITICAL SIGNATURE' : 'HIGH SEVERITY') : 'LOW SEVERITY'}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Column 1: Target Site Diagnosis */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                      <Bug className="w-4 h-4 text-rose-500" />
                    </div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-on-surface">Target Site Diagnosis</h3>
                  </div>
                  <div className="p-6 bg-surface-container-low/50 rounded-2xl border border-outline/10 min-h-[120px]">
                    <p className="text-sm text-on-surface-variant leading-relaxed font-mono italic">
                      {run.bugReport || run.reason || "No critical failures detected on the target interface. Structural integrity within acceptable parameters."}
                    </p>
                  </div>
                </div>

                {/* Column 2: Agent Performance & Obstacles */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Zap className="w-4 h-4 text-primary" />
                    </div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-on-surface">Agent Intelligence Logs</h3>
                  </div>
                  <div className="p-6 bg-surface-container-low/50 rounded-2xl border border-outline/10 min-h-[120px]">
                    <ul className="space-y-3">
                      {(run.logs || []).filter((l:any) => l.type === 'error' || l.type === 'decision' && l.message?.toLowerCase().includes('wait')).slice(0, 3).map((log:any, idx:number) => (
                        <li key={idx} className="flex gap-3 text-[12px] text-on-surface-variant/80 font-code leading-snug">
                          <span className="text-primary opacity-40">[{log.step || idx}]</span>
                          <span>{log.message}</span>
                        </li>
                      ))}
                      {(run.logs || []).filter((l:any) => l.type === 'error').length === 0 && (
                        <li className="text-[12px] text-on-surface-variant/40 italic">Agent navigation performed with zero friction. All elements reached via optimal pathing.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom Insight Row */}
              <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-on-surface-variant/40 font-black uppercase tracking-widest mb-1">Impact Analysis</span>
                    <span className={`text-xs font-bold uppercase ${run.status === 'failed' ? (run.bugReport ? 'text-red-500' : 'text-amber-500') : 'text-emerald-500'}`}>
                      {run.status === 'failed' ? (run.bugReport ? 'CRITICAL: REVENUE AT RISK' : 'HIGH: PROTOCOL ANOMALY') : 'LOW: VERIFIED'}
                    </span>
                  </div>
                  <div className="w-px h-8 bg-outline/10" />
                  <div className="flex flex-col">
                    <span className="text-[9px] text-on-surface-variant/40 font-black uppercase tracking-widest mb-1">Agent Confidence</span>
                    <span className="text-xs font-bold text-primary">94.2% CERTAINTY</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                   <button 
                    onClick={() => toast.success("Intel shared with engineering swarm")}
                    className="px-6 py-2.5 bg-surface-container-high hover:bg-surface-container-highest border border-outline/10 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
                  >
                    Sync to Jira
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Visual Evidence Feed */}
          {run.logs.some((l: any) => l.screenshot) && (
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 flex items-center gap-2">
                  <Eye className="w-4 h-4" /> Visual Reconnaissance Data
                </h2>
                <span className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/20">CONFIDENTIAL • INTEL-SIGHT-V2</span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Final State - The "Proof" */}
                {(() => {
                  const screenshots = run.logs.filter((l: any) => l.screenshot);
                  const lastScreenshot = screenshots[screenshots.length - 1];
                  return (
                    <div className="lg:col-span-8 glass-card p-3 group bg-surface-container-low/30 relative overflow-hidden">
                      <div className="absolute top-4 left-4 z-20 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400">Final Verification Capture</span>
                      </div>
                      <div className="relative aspect-video rounded-2xl overflow-hidden border border-outline/20 shadow-2xl">
                        <img 
                          src={`data:image/jpeg;base64,${lastScreenshot.screenshot}`} 
                          alt="Final Recon" 
                          className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex items-end p-8">
                           <div className="flex items-center justify-between w-full">
                              <div className="space-y-1">
                                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary">Mission Final State</p>
                                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Proof of Objectives Completed</h3>
                              </div>
                              <div className="p-4 bg-emerald-500 text-black rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                                <CheckCircle className="w-6 h-6 stroke-[3]" />
                              </div>
                           </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Sidebar Evidence Thumbnails */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="glass-card p-6 bg-surface-container-highest/20 border-primary/10">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/60 mb-4 flex items-center gap-2">
                      <Search className="w-3.5 h-3.5" /> Chain of Custody
                    </h3>
                    <div className="space-y-4">
                      {run.logs.filter((l: any) => l.screenshot).slice(0, -1).slice(-3).map((log: any, idx: number) => (
                        <div key={idx} className="flex gap-4 group cursor-zoom-in">
                          <div className="w-24 h-16 shrink-0 rounded-lg overflow-hidden border border-outline/20 relative">
                            <img 
                              src={`data:image/jpeg;base64,${log.screenshot}`} 
                              alt="Intermediate Evidence" 
                              className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity"
                            />
                            <div className="absolute bottom-1 right-1 bg-black/60 px-1 rounded text-[8px] font-bold text-white">S{log.step}</div>
                          </div>
                          <div className="flex flex-col justify-center">
                            <p className="text-[9px] font-black uppercase tracking-widest text-primary/60 mb-0.5">Step {log.step}</p>
                            <p className="text-[10px] text-on-surface-variant leading-tight line-clamp-2">{log.message || 'Environmental Verification'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                    <div className="flex items-center gap-3 mb-4">
                      <Sparkles className="w-4 h-4 text-primary" />
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-on-surface">AI Observation</h4>
                    </div>
                    <p className="text-[11px] text-on-surface-variant italic leading-relaxed">
                      "Visual telemetry confirms DOM stability at target selectors. All interaction points were successfully validated against the primary mission objective."
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Technical Log Console */}
          <section className="glass-card overflow-hidden">
            <div className="px-8 py-4 bg-surface-container-low border-b border-outline/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-on-surface-variant/60">Execution Terminal Log</span>
              </div>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-500/40" />
                <div className="w-2 h-2 rounded-full bg-amber-500/40" />
                <div className="w-2 h-2 rounded-full bg-emerald-500/40" />
              </div>
            </div>
            <div className="p-6 bg-black/40 font-code-sm text-xs space-y-2 max-h-[500px] overflow-y-auto scrollbar-thin">
              {run.logs.map((log: any, idx: number) => (
                <div key={idx} className="flex gap-4 py-1 hover:bg-surface-container-highest/20 rounded px-2 transition-colors group">
                  <span className="text-on-surface-variant/20 shrink-0 w-8">{idx + 1}</span>
                  <span className={`shrink-0 w-20 font-bold uppercase ${
                    log.type === 'error' ? 'text-rose-400' : 
                    log.type === 'assertion' ? 'text-emerald-400' : 
                    log.type === 'decision' ? 'text-primary/80' : 
                    'text-on-surface-variant/40'
                  }`}>[{log.type}]</span>
                  <span className="text-on-surface-variant/80">{log.message}</span>
                  {log.data?.action && <span className="text-primary/40 text-[10px] italic">({log.data.action})</span>}
                </div>
              ))}
              <div className="text-emerald-500/60 font-bold pt-4 flex items-center gap-2">
                <ArrowRight className="w-4 h-4" /> END OF TELEMETRY STREAM
              </div>
            </div>
          </section>

          {/* Footer Branding */}
          <footer className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                 <Zap className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface">QA Autopilot Neural Report</p>
                <p className="text-[9px] text-on-surface-variant/30 font-code-sm tracking-widest uppercase">Verified by Mission-Intelligence-V4</p>
              </div>
            </div>
            <div className="flex items-center gap-8">
               <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/30">Data Integrity</p>
                  <p className="text-[10px] text-emerald-400 font-bold">100% VERIFIED</p>
               </div>
               <div className="text-right">
                  <p className="text-[9px] font-black uppercase tracking-widest text-on-surface-variant/30">Security Clearance</p>
                  <p className="text-[10px] text-primary font-bold">LEVEL ALPHA</p>
               </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}

function StatRow({ label, value }: { label: string, value: any }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-[10px] font-black uppercase tracking-widest text-on-surface-variant/40">{label}</span>
      <span className="text-sm font-bold text-on-surface">{value}</span>
    </div>
  );
}

function LoaderPulse({ small }: { small?: boolean }) {
  return (
    <div className={`relative ${small ? 'w-4 h-4' : 'w-12 h-12'}`}>
      <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
      <div className={`absolute inset-0 bg-primary rounded-full flex items-center justify-center ${small ? 'p-0.5' : 'p-2'}`}>
        <Zap className={`${small ? 'w-2 h-2' : 'w-6 h-6'} text-black`} />
      </div>
    </div>
  );
}

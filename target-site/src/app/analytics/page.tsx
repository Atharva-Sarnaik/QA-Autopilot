'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { 
  TrendingUp, 
  Bug, 
  Zap, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity,
  Filter,
  Download,
  Calendar,
  Search,
  MoreHorizontal,
  ChevronRight,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { motion } from 'framer-motion';

const blurFadeIn = {
  initial: { opacity: 0, y: 20, filter: 'blur(10px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30d');
  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [anomalySearchQuery, setAnomalySearchQuery] = useState('');

  // --- MOCK DATA FALLBACK ---
  const MOCK_VOLUMES = [...Array(30)].map((_, i) => ({ height: 40 + Math.random() * 60, success: 85 + Math.random() * 15 }));
  const MOCK_DISTRIBUTION = [
    { label: 'Critical', value: '45%', color: 'bg-primary' },
    { label: 'High', value: '30%', color: 'bg-success' },
    { label: 'Medium', value: '25%', color: 'bg-amber-500' },
  ];
  // ---------------------------

  React.useEffect(() => {
    const fetchRuns = async () => {
      try {
        const res = await fetch('/api/runs');
        if (res.ok) {
          const data = await res.json();
          setRuns(data);
        }
      } catch (e) {
        console.error("Failed to fetch runs for analytics", e);
      } finally {
        setLoading(false);
      }
    };
    fetchRuns();
  }, []);

  // --- FILTERED DATA ---
  const filteredRuns = React.useMemo(() => {
    const now = new Date();
    return runs.filter(r => {
      const runDate = new Date(r.createdAt);
      if (timeRange === '24h') return (now.getTime() - runDate.getTime()) <= 24 * 60 * 60 * 1000;
      if (timeRange === '7d') return (now.getTime() - runDate.getTime()) <= 7 * 24 * 60 * 60 * 1000;
      if (timeRange === '30d') return (now.getTime() - runDate.getTime()) <= 30 * 24 * 60 * 60 * 1000;
      return true; // 'All'
    });
  }, [runs, timeRange]);

  // --- REAL DATA CALCULATIONS ---
  const successfulMissions = filteredRuns.filter(r => 
    r.status === 'success' || 
    (r.status === 'failed' && r.reason && r.reason.includes('SUMMARY'))
  ).length;

  const successRate = filteredRuns.length > 0 
    ? ((successfulMissions / filteredRuns.length) * 100).toFixed(1)
    : '0.0';
    
  const criticalBugs = filteredRuns.filter(r => r.status === 'failed' && r.bugReport).length;
  const highBugs = filteredRuns.filter(r => r.status === 'failed' && !r.bugReport).length;
  const lowBugs = filteredRuns.filter(r => r.status !== 'failed').length;
  
  const bugsCount = criticalBugs + highBugs + lowBugs;
  
  const bugDistribution = [
    { label: 'Critical', value: bugsCount > 0 ? `${((criticalBugs / bugsCount) * 100).toFixed(0)}%` : '0%', color: 'bg-red-500', count: criticalBugs },
    { label: 'High', value: bugsCount > 0 ? `${((highBugs / bugsCount) * 100).toFixed(0)}%` : '0%', color: 'bg-amber-500', count: highBugs },
    { label: 'Low', value: bugsCount > 0 ? `${((lowBugs / bugsCount) * 100).toFixed(0)}%` : '0%', color: 'bg-emerald-500', count: lowBugs },
  ];
  
  const avgLatency = filteredRuns.length > 0 
    ? (filteredRuns.reduce((acc, r) => {
        if (r.completedAt && r.createdAt) {
          return acc + (new Date(r.completedAt).getTime() - new Date(r.createdAt).getTime()) / 1000;
        }
        return acc + 45;
      }, 0) / filteredRuns.length).toFixed(0)
    : '0';

  const realVolumes = [...Array(30)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dayCount = filteredRuns.filter(r => new Date(r.createdAt).toDateString() === date.toDateString()).length;
    return { height: dayCount > 0 ? 20 + (dayCount * 15) : 5, count: dayCount };
  });

  const anomalies = filteredRuns
    .filter(r => r.status === 'failed' || r.bugReport)
    .filter(r => {
      if (!anomalySearchQuery) return true;
      const query = anomalySearchQuery.toLowerCase();
      return (
        r.id.toLowerCase().includes(query) || 
        (r.bugReport && r.bugReport.toLowerCase().includes(query)) ||
        (r.reason && r.reason.toLowerCase().includes(query)) ||
        (r.goal && r.goal.toLowerCase().includes(query))
      );
    })
    .slice(0, 5)
    .map(r => ({
      id: r.id.slice(0, 8),
      swarm: r.bugReport || r.reason || r.goal,
      severity: r.status === 'failed' ? (r.bugReport ? 'Critical' : 'High') : 'Low',
      time: new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: r.status === 'failed' ? 'Revenue at Risk' : 'Verified',
      fullId: r.id
    }));
  // ------------------------------

  const [isMounted, setIsMounted] = useState(false);
  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <div className="flex h-screen bg-background text-on-surface overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-y-auto pt-16">
        {/* Global Top App Bar */}
        <header className="fixed top-0 left-0 w-full h-16 border-b border-outline/10 flex items-center justify-between px-xl bg-background/80 backdrop-blur-md z-[60]">
          <div className="flex items-center gap-12">
            <BrandHeader />
          </div>
          
          <div className="flex items-center gap-md">
            <div className="flex bg-surface-container-low border border-outline/10 rounded-lg p-1">
              {['24h', '7d', '30d', 'All'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${timeRange === range ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-high'}`}
                >
                  {range}
                </button>
              ))}
            </div>
            <div className="h-8 w-px bg-outline/10 mx-2" />
            <ThemeToggle />
            <button className="h-10 w-10 rounded-full bg-surface-container-high border border-outline/10 flex items-center justify-center hover:bg-surface-container-highest transition-colors">
              <Download className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="p-xl space-y-xl max-w-container-max mx-auto w-full">
          {/* Page Title Section - Now below navbar */}
          <div className="flex items-center gap-md mb-8">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/5">
              <TrendingUp className="text-primary w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display-lg text-3xl text-on-surface leading-none">Mission Analytics</h1>
              <p className="font-label-caps text-on-surface-variant text-[10px] tracking-[0.2em] mt-1.5 opacity-60 uppercase">
                Intelligence Protocol v4.2
              </p>
            </div>
          </div>
          {/* KPI Grid */}
          <motion.div 
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg"
          >
            {[
              { label: 'Operational Health', value: `${successRate}%`, trend: '+2.1%', icon: ShieldCheck, color: 'text-success' },
              { label: 'Anomalies Captured', value: bugsCount.toString(), trend: '+14%', icon: Bug, color: 'text-primary' },
              { label: 'Neural Token Cost', value: `$${(runs.length * 0.12).toFixed(2)}`, trend: '-8.4%', icon: Zap, color: 'text-amber-500' },
              { label: 'Avg Execution', value: `${avgLatency}s`, trend: '-12s', icon: Clock, color: 'text-blue-500' },
            ].map((kpi, i) => (
              <motion.div 
                key={i}
                variants={blurFadeIn}
                className="glass-card p-xl flex flex-col justify-between group hover:border-primary/30 transition-all"
              >
                <div className="flex justify-between items-start mb-md">
                  <div className={`p-2 rounded-lg bg-surface-container-highest border border-outline/10`}>
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                  </div>
                  <span className={`flex items-center text-[10px] font-bold ${kpi.trend.startsWith('+') ? 'text-success' : 'text-success'}`}>
                    {kpi.trend} {kpi.trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3 ml-0.5" /> : <ArrowDownRight className="w-3 h-3 ml-0.5" />}
                  </span>
                </div>
                <div>
                  <div className="font-label-caps text-[10px] text-on-surface-variant tracking-[0.15em] mb-1 opacity-70">
                    {kpi.label}
                  </div>
                  <div className="font-display-lg text-2xl group-hover:scale-105 transition-transform origin-left">
                    {kpi.value}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Main Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-xl">
            <motion.div 
              variants={blurFadeIn}
              initial="initial"
              animate="animate"
              className="lg:col-span-2 glass-card p-xl relative overflow-hidden"
            >
              <div className="flex justify-between items-center mb-xl relative z-10">
                <div>
                  <h3 className="font-headline-md text-lg">Mission Volume Over Time</h3>
                  <p className="text-sm text-on-surface-variant opacity-60">Success rate vs throughput velocity</p>
                </div>
                <div className="flex items-center gap-sm">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    <span className="text-[10px] font-bold text-primary">LIVE TELEMETRY</span>
                  </div>
                  <button className="p-2 hover:bg-surface-container-high rounded-lg transition-colors text-on-surface-variant">
                    <Filter className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Real Chart Area */}
              <div className="h-64 w-full relative flex items-end justify-between gap-1 pt-4">
                {isMounted && realVolumes.map((vol, i) => {
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                      {/* Bar */}
                      <div 
                        className="w-full bg-primary/20 rounded-t-sm transition-all group-hover:bg-primary/40 relative overflow-hidden"
                        style={{ height: `${vol.height}%` }}
                      >
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: '100%' }}
                          transition={{ delay: 0.5 + i * 0.02, duration: 1 }}
                          className="absolute bottom-0 left-0 w-full bg-primary/30"
                        />
                      </div>
                      {/* Hover Tooltip Real */}
                      <div className="absolute bottom-full mb-2 bg-surface-container-highest border border-outline/20 p-2 rounded text-[10px] shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                        <div className="font-bold text-primary">Day {i + 1}</div>
                        <div className="text-on-surface/80">Missions: {vol.count}</div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Trend Line Mock */}
                <svg className="absolute inset-x-0 bottom-0 w-full h-full pointer-events-none opacity-50 overflow-visible" preserveAspectRatio="none">
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 2, ease: "easeInOut", delay: 1 }}
                    d="M 0,150 Q 50,140 100,160 T 200,120 T 300,140 T 400,100 T 500,130 T 600,110 T 700,140 T 800,120 T 900,150 T 1000,130"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_var(--color-primary)]"
                  />
                </svg>
              </div>
              
              <div className="mt-md flex justify-between text-[10px] font-label-caps text-on-surface-variant opacity-40">
                <span>01 MAY</span>
                <span>08 MAY</span>
                <span>15 MAY</span>
                <span>22 MAY</span>
                <span>30 MAY</span>
              </div>
            </motion.div>

            <motion.div 
              variants={blurFadeIn}
              initial="initial"
              animate="animate"
              className="glass-card p-xl flex flex-col"
            >
              <h3 className="font-headline-md text-lg mb-md text-on-surface">Bug Distribution</h3>
              <p className="text-sm text-on-surface-variant opacity-60 mb-lg">Severity breakdown by swarm</p>
              
              <div className="flex-1 flex flex-col items-center justify-center relative">
                {/* Donut Chart Mock */}
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--color-outline)" strokeWidth="8" className="opacity-10" />
                    
                    {/* Critical Segment */}
                    <motion.circle 
                      cx="50" cy="50" r="40" fill="transparent" stroke="#ef4444" strokeWidth="8"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: bugsCount > 0 ? (criticalBugs / bugsCount) : 0 }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      style={{ rotate: -90, transformOrigin: "50% 50%" }}
                    />
                    
                    {/* High Segment */}
                    <motion.circle 
                      cx="50" cy="50" r="40" fill="transparent" stroke="#f59e0b" strokeWidth="8"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: bugsCount > 0 ? (highBugs / bugsCount) : 0 }}
                      transition={{ duration: 1.5, delay: 0.2, ease: "circOut" }}
                      style={{ 
                        rotate: bugsCount > 0 ? -90 + (criticalBugs / bugsCount) * 360 : -90, 
                        transformOrigin: "50% 50%" 
                      }}
                    />
                    
                    {/* Low Segment */}
                    <motion.circle 
                      cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="8"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: bugsCount > 0 ? (lowBugs / bugsCount) : 0 }}
                      transition={{ duration: 1.5, delay: 0.4, ease: "circOut" }}
                      style={{ 
                        rotate: bugsCount > 0 ? -90 + ((criticalBugs + highBugs) / bugsCount) * 360 : -90, 
                        transformOrigin: "50% 50%" 
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="font-display-lg text-3xl">{bugsCount}</div>
                    <div className="font-label-caps text-[8px] opacity-40 tracking-widest uppercase">Total Bugs</div>
                  </div>
                </div>

                <div className="w-full mt-xl space-y-md">
                  {bugDistribution.map((item, i) => (
                    <div key={i} className="flex justify-between items-center group">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${item.color} group-hover:scale-150 transition-transform`} />
                        <span className="text-xs text-on-surface-variant group-hover:text-on-surface transition-colors">{item.label}</span>
                      </div>
                      <span className="text-xs font-bold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
          
          {/* Anomalies Feed */}
          <motion.div 
            variants={blurFadeIn}
            initial="initial"
            animate="animate"
            className="glass-card overflow-hidden"
          >
            <div className="p-xl border-b border-outline/10 flex justify-between items-center">
              <div>
                <h3 className="font-headline-md text-lg">System Anomalies Feed</h3>
                <p className="text-sm text-on-surface-variant opacity-60">Critical failures requiring protocol review</p>
              </div>
              <div className="flex items-center gap-sm">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-40" />
                  <input 
                    type="text" 
                    placeholder="Search anomalies..." 
                    value={anomalySearchQuery}
                    onChange={(e) => setAnomalySearchQuery(e.target.value)}
                    className="bg-surface-container-low border border-outline/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors w-64"
                  />
                </div>
                <button className="p-2 hover:bg-surface-container-high rounded-lg transition-colors border border-outline/10">
                  <Activity className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline/10">
                    <th className="px-xl py-4 font-label-caps text-[10px] tracking-widest opacity-60 uppercase">Anomaly ID</th>
                    <th className="px-xl py-4 font-label-caps text-[10px] tracking-widest opacity-60 uppercase">Target Diagnosis</th>
                    <th className="px-xl py-4 font-label-caps text-[10px] tracking-widest opacity-60 uppercase">Intensity</th>
                    <th className="px-xl py-4 font-label-caps text-[10px] tracking-widest opacity-60 uppercase">Detection Time</th>
                    <th className="px-xl py-4 font-label-caps text-[10px] tracking-widest opacity-60 uppercase">Status</th>
                    <th className="px-xl py-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline/5 font-sans">
                  {anomalies.map((anomaly, i) => (
                    <tr key={i} className="hover:bg-surface-container-low/30 transition-colors group">
                      <td className="px-xl py-4 font-label-caps text-xs text-primary font-bold">{anomaly.id}</td>
                      <td className="px-xl py-4 text-sm flex items-center gap-2">
                        <Cpu className="w-4 h-4 opacity-40" />
                        <span className="truncate max-w-[200px]">{anomaly.swarm}</span>
                      </td>
                      <td className="px-xl py-4">
                        <div className="flex items-center gap-2">
                          <div className={`h-1.5 w-12 bg-outline/20 rounded-full overflow-hidden`}>
                            <div 
                              className={`h-full ${anomaly.severity === 'Critical' ? 'bg-red-500' : anomaly.severity === 'High' ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                              style={{ width: anomaly.severity === 'Critical' ? '100%' : anomaly.severity === 'High' ? '70%' : '40%' }}
                            />
                          </div>
                          <span className="text-[10px] font-bold opacity-60">{anomaly.severity}</span>
                        </div>
                      </td>
                      <td className="px-xl py-4 text-sm opacity-60">{anomaly.time}</td>
                      <td className="px-xl py-4 text-xs font-bold">
                        <span className={`px-2 py-0.5 rounded border ${anomaly.status === 'Revenue at Risk' ? 'border-primary/20 text-primary bg-primary/5' : 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5'}`}>
                          {anomaly.status}
                        </span>
                      </td>
                      <td className="px-xl py-4 text-right">
                        <Link href={`/report/${anomaly.fullId}`} className="p-1 hover:bg-surface-container-high rounded transition-colors opacity-0 group-hover:opacity-100 flex items-center justify-end">
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {anomalies.length === 0 && !loading && (
                    <tr>
                      <td colSpan={6} className="px-xl py-12 text-center text-on-surface-variant/40 italic">
                        No critical anomalies detected in the current telemetry window.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-lg bg-surface-container-lowest/50 border-t border-outline/10 flex justify-center">
              <Link href="/history" className="text-xs font-label-caps text-primary hover:underline transition-all flex items-center gap-2 tracking-widest">
                VIEW ALL HISTORICAL TELEMETRY <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

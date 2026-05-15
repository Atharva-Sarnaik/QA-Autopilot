'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { useSidebar } from '@/components/SidebarProvider';
import { Play, Square, Loader2, CheckCircle, XCircle, Terminal, Eye, BrainCircuit, MousePointer2, Filter, AlertTriangle, Bug, Sparkles, Plus, Trash2, ListTree, ArrowRightCircle, Clock, FileText, Rocket, History, Settings, Bell, Zap, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'react-hot-toast';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useRouter, useSearchParams } from 'next/navigation';

type LogEntry = {
  id: string;
  type: 'log' | 'step_start' | 'decision' | 'action' | 'error' | 'done' | 'assertion' | 'bug';
  message?: string;
  step?: number;
  data?: any;
  passed?: boolean;
  expected?: string;
  actual?: string;
};

type SwarmRun = {
  id: string;
  url: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  logs: LogEntry[];
  screenshot: string | null;
  reason?: string;
  progress: number;
};

function AutopilotContent() {
  const { isSwarmMode, setIsSwarmMode } = useSidebar();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetParam = searchParams.get('reset');

  const [url, setUrl] = useState('');
  const [goal, setGoal] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const currentRunIdRef = useRef<string | null>(null);
  const [showRawLogs, setShowRawLogs] = useState(false);

  // Replay State
  const [pastRuns, setPastRuns] = useState<any[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);

  // Phase 4: Diagnostics State
  const [activeTab, setActiveTab] = useState<'timeline' | 'diagnostics'>('timeline');
  const [consoleLogs, setConsoleLogs] = useState<any[]>([]);
  const [bugReport, setBugReport] = useState<string | null>(null);

  // Phase 5: Multi-Agent Swarm State
  const [swarmUrls, setSwarmUrls] = useState('');
  const [maxConcurrent, setMaxConcurrent] = useState(3);
  const [swarmRuns, setSwarmRuns] = useState<SwarmRun[]>([]);

  // Handle Reset Signal
  useEffect(() => {
    if (resetParam === 'true') {
      setUrl('');
      setGoal('');
      setLogs([]);
      setCurrentImage(null);
      setRunId(null);
      setSwarmUrls('');
      setSwarmRuns([]);
      router.replace('/autopilot');
      toast.success("Mission Cleared");
    }
  }, [resetParam, router]);

  const SINGLE_PRESETS = [
    {
      name: "SauceDemo (Login + Add)",
      url: "https://www.saucedemo.com",
      goal: "Login with username 'standard_user' and password 'secret_sauce', then add the 'Sauce Labs Backpack' to the cart."
    },
    {
      name: "Wikipedia (Knowledge Validation)",
      url: "https://en.wikipedia.org",
      goal: "Search for 'Apollo 11', navigate to the article, and verify that the launch date listed is July 16, 1969."
    },
    {
      name: "Hacker News (Intel Extraction)",
      url: "https://news.ycombinator.com",
      goal: "Identify the top story on the front page and report its title and the number of points it currently has."
    },
    {
      name: "GitHub (Repository Recon)",
      url: "https://github.com",
      goal: "Search for 'nextjs', navigate to the vercel/next.js repository, and find the current number of Stars and Forks."
    },
    {
      name: "The Internet (Broken Images)",
      url: "https://the-internet.herokuapp.com/broken_images",
      goal: "Analyze the page and report the filenames of all images that are failing to load (broken images)."
    }
  ];

  const WORKFLOW_PRESETS = [
    {
      name: "SauceDemo Full Suite",
      url: "https://www.saucedemo.com",
      steps: [
        "Login with 'standard_user' and 'secret_sauce'",
        "Add the first 3 items to the cart",
        "Go to the cart and verify there are 3 items",
        "Click checkout and enter 'John', 'Doe', '12345'",
        "Verify the subtotal is correct before clicking finish"
      ]
    },
    {
      name: "Amazon Search & Filter",
      url: "https://www.amazon.com",
      steps: [
        "Search for 'Mechanical Keyboard'",
        "Filter results by '4 Stars & Up'",
        "Click on the first non-sponsored product",
        "Verify that the 'Add to Cart' button is visible and active"
      ]
    },
    {
      name: "Demoblaze Purchase Flow",
      url: "https://www.demoblaze.com",
      steps: [
        "Navigate to the 'Laptops' category",
        "Select the 'Sony vaio i5'",
        "Click 'Add to cart' and handle the confirmation alert",
        "Go to the 'Cart' page and verify the item is present"
      ]
    }
  ];
  const applySinglePreset = (preset: typeof SINGLE_PRESETS[0]) => {
    setUrl(preset.url);
    setGoal(preset.goal);
    setIsWorkflowMode(false);
  };

  const applyWorkflowPreset = (preset: typeof WORKFLOW_PRESETS[0]) => {
    setUrl(preset.url);
    setSteps(preset.steps);
    setIsWorkflowMode(true);
  };

  const [isWorkflowMode, setIsWorkflowMode] = useState(false);
  const [steps, setSteps] = useState<string[]>(['Navigate to the shop', 'Add a product to the cart', 'Verify the subtotal is correct']);

  const addStep = () => setSteps([...steps, '']);
  const updateStep = (index: number, value: string) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };
  const removeStep = (index: number) => setSteps(steps.filter((_, i) => i !== index));

  const abortControllerRef = useRef<AbortController | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    try {
      const res = await fetch('/api/runs');
      if (res.ok) {
        const data = await res.json();
        setPastRuns(data);
      }
    } catch (e) {
      console.error("Failed to fetch runs", e);
    }
  };

  const loadReplay = async (id: string) => {
    if (isRunning) return;
    setIsReplaying(true);
    setSelectedRunId(id);
    setLogs([]);
    setCurrentImage(null);
    setRunId(id);

    try {
      const res = await fetch(`/api/runs/${id}`);
      if (res.ok) {
        const run = await res.json();
        setUrl(run.targetUrl);
        setGoal(run.goal);

        // Reconstruct timeline
        const reconstructedLogs: LogEntry[] = [];
        let latestScreenshot: string | null = null;

        run.logs.forEach((log: any) => {
          const newId = log.id;
          reconstructedLogs.push({ 
            id: newId, 
            type: log.type as any, 
            step: log.step, 
            message: log.message,
            data: log.data || {},
            passed: log.data?.assertion_passed,
            expected: log.data?.expected,
            actual: log.data?.actual
          });
          if (log.screenshot) latestScreenshot = log.screenshot;
        });

        if (run.status !== 'running') {
          reconstructedLogs.push({ id: 'done', type: 'done', data: { success: run.status === 'success', reason: run.reason } });
        }

        setLogs(reconstructedLogs);
        if (latestScreenshot) {
          setCurrentImage(`/runs/${id}/${latestScreenshot}`);
        }
      }
    } catch (e) {
      console.error("Failed to load replay", e);
    }
  };

  const deleteRun = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this mission?")) return;
    
    try {
      const res = await fetch(`/api/runs/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success("Mission deleted");
        fetchRuns();
        if (selectedRunId === id) {
          setSelectedRunId(null);
          setLogs([]);
          setCurrentImage(null);
        }
      }
    } catch (e) {
      console.error("Failed to delete run", e);
    }
  };

  useEffect(() => {
    if (logs.length > 0) {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [logs]);

  const handleStart = async () => {
    if (isSwarmMode) {
      handleSwarmStart();
      return;
    }
    if (isRunning) return;
    setIsRunning(true);
    setLogs([]);
    setConsoleLogs([]);
    setBugReport(null);
    setCurrentImage(null);
    setRunId(null);
    currentRunIdRef.current = null;
    setIsReplaying(false);
    setSelectedRunId(null);
    setActiveTab('timeline');

    abortControllerRef.current = new AbortController();

    // URL Sanitization: Prevent doubled URLs or malformed inputs
    let sanitizedUrl = url.trim();
    if (sanitizedUrl.includes('http') && sanitizedUrl.lastIndexOf('http') > 0) {
      // Take the last occurrence of http
      sanitizedUrl = sanitizedUrl.substring(sanitizedUrl.lastIndexOf('http'));
      setUrl(sanitizedUrl);
    }

    try {
      const payload = isWorkflowMode 
        ? { url: sanitizedUrl, steps, mode: 'workflow' }
        : { url: sanitizedUrl, goal, mode: 'single' };

      const res = await fetch('/api/autopilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortControllerRef.current.signal,
      });

      if (!res.body) throw new Error("No response body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';

          for (const part of parts) {
            const trimmedPart = part.trim();
            if (trimmedPart.startsWith('data: ')) {
              const jsonStr = trimmedPart.slice(6).trim();
              if (jsonStr) {
                let data;
                try {
                  data = JSON.parse(jsonStr);
                } catch (e) {
                  console.error("Failed to parse SSE JSON:", jsonStr, e);
                  continue;
                }
                
                try {
                  handleIncomingData(data);
                } catch (e) {
                  console.error("Error processing agent data:", e);
                }
              }
            }
          }
        }

        if (done) break;
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setLogs(prev => [...prev, { id: Date.now().toString(), type: 'error', message: err.message }]);
      }
    } finally {
      setIsRunning(false);
      // Small delay to ensure backend persistence finishes before we fetch
      setTimeout(() => {
        fetchRuns();
      }, 1000);
    }
  };

  const handleSwarmStart = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setSwarmRuns([]);
    
    const urls = swarmUrls.split('\n').map(u => u.trim()).filter(u => u.length > 0);
    if (urls.length === 0) {
      setIsRunning(false);
      return;
    }

    const initialSwarm: SwarmRun[] = urls.map((u, i) => ({
      id: `swarm-${Date.now()}-${i}`,
      url: u,
      status: 'pending',
      logs: [],
      screenshot: null,
      progress: 0
    }));

    setSwarmRuns(initialSwarm);

    // Staggered launch with concurrency control
    let activeCount = 0;
    const queue = [...initialSwarm];
    
    const runNext = async () => {
      if (queue.length === 0) return;
      
      const swarmRun = queue.shift()!;
      activeCount++;
      
      // Update status to running
      setSwarmRuns(prev => prev.map(r => r.id === swarmRun.id ? { ...r, status: 'running' } : r));
      
      await runSwarmAgent(swarmRun);
      
      activeCount--;
      runNext();
    };

    // Launch initial batch
    for (let i = 0; i < Math.min(maxConcurrent, urls.length); i++) {
      runNext();
      // 2-second stagger delay
      if (i < urls.length - 1) await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const runSwarmAgent = async (swarmRun: SwarmRun) => {
    const controller = new AbortController();
    
    try {
      const res = await fetch('/api/autopilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: swarmRun.url, goal, mode: 'single' }),
        signal: controller.signal,
      });

      if (!res.body) throw new Error("No response body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';
          for (const part of parts) {
            const trimmedPart = part.trim();
            if (trimmedPart.startsWith('data: ')) {
              const jsonStr = trimmedPart.slice(6).trim();
              if (jsonStr) {
                try {
                  const data = JSON.parse(jsonStr);
                  
                  // Update swarm run state
                  setSwarmRuns(prev => prev.map(r => {
                    if (r.id === swarmRun.id) {
                      const updatedLogs = [...r.logs, { id: Date.now().toString(), ...data }];
                      const updatedScreenshot = data.screenshot ? `data:image/jpeg;base64,${data.screenshot}` : r.screenshot;
                      
                      let newStatus = r.status;
                      let reason = r.reason;
                      if (data.type === 'done') {
                        newStatus = data.data?.success ? 'success' : 'failed';
                        reason = data.data?.reason;
                      }

                      return { 
                        ...r, 
                        logs: updatedLogs, 
                        screenshot: updatedScreenshot,
                        status: newStatus,
                        reason,
                        progress: Math.min(r.progress + 10, 100) // Simple progress estimation
                      };
                    }
                    return r;
                  }));
                } catch (e) {
                  console.error("Failed to parse Swarm SSE data:", jsonStr, e);
                }
              }
            }
          }
        }
        if (done) break;
      }
    } catch (err: any) {
      setSwarmRuns(prev => prev.map(r => r.id === swarmRun.id ? { ...r, status: 'failed', reason: err.message } : r));
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setIsRunning(false);
  };

  const handleIncomingData = (data: any) => {
    const id = Date.now().toString() + Math.random();

    if (data.type === 'setup') {
      setRunId(data.runId);
      currentRunIdRef.current = data.runId;
    } else if (data.type === 'done') {
      setIsRunning(false);
      const res = data.data || { success: true, reason: 'Mission ended' };
      const isSuccess = res.success;
      const report = res.bug_report || bugReport; // Use current state bugReport if not in data
      
      setLogs(prev => [...prev, { id, type: 'done', data: res }]);
      if (report) setBugReport(report);

      // CRITICAL: Finalize via dedicated API for maximum reliability
      const runIdToFinalize = currentRunIdRef.current;
      if (runIdToFinalize) {
        fetch(`/api/runs/${runIdToFinalize}/finalize`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: isSuccess ? 'success' : 'failed',
            reason: res.reason || (isSuccess ? 'Mission Accomplished' : 'Mission Failed'),
            bugReport: report
          })
        }).then(() => {
          console.log(`[UI] Run ${runIdToFinalize} finalized successfully.`);
          fetchRuns(); // Refresh history sidebar
        }).catch(err => console.error("Finalization failed:", err));
      }
      
      if (isSuccess) {
        toast.success("Mission Accomplished!");
      } else {
        toast.error("Mission failed. Check diagnostics.");
      }
    } else if (data.type === 'bug_report') {
      setBugReport(data.message);
    } else if (data.type === 'error' || data.type === 'error_log') {
      setLogs(prev => [...prev, { id, type: 'error', message: data.message }]);
    } else if (data.type === 'console_log') {
      setConsoleLogs(prev => [...prev, { id: Date.now().toString(), level: data.level, message: data.message, timestamp: Date.now() }]);
    } else {
      // Update the live vision feed with base64 data
      if (data.screenshot) {
        setCurrentImage(`data:image/jpeg;base64,${data.screenshot}`);
      }

      setLogs(prev => [...prev, { 
        id, 
        type: data.type as any, 
        step: data.step, 
        message: data.message,
        data: data.data || data.action_data || {},
        passed: data.data?.assertion_passed,
        expected: data.data?.expected,
        actual: data.data?.actual
      }]);
    }
  };

  // Support for direct replay from history page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const replayId = params.get('replay');
    if (replayId && !isRunning) {
      loadReplay(replayId);
      // Clear URL param after loading
      window.history.replaceState({}, '', '/autopilot');
    }
  }, [pastRuns]);


  return (
    <div className="flex min-h-screen bg-background text-on-surface font-body-base selection:bg-primary/30 selection:text-primary overflow-x-hidden">
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#121314', color: '#fff', fontSize: '12px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' } }} />
      
      {/* Sidebar Navigation */}
      <Sidebar 
        onNewMission={() => { 
          setUrl(''); 
          setGoal(''); 
          setLogs([]); 
          setCurrentImage(null); 
          setSwarmUrls('');
          setSwarmRuns([]);
          toast.success("Mission Cleared");
        }}
      />

      <div className="flex-1 flex flex-col min-h-screen pt-16">
        {/* Top App Bar */}
        <header className="fixed top-0 left-0 w-full h-16 bg-surface/80 backdrop-blur-xl border-b border-outline/20 z-[60] flex justify-between items-center px-8">
          <div className="flex items-center gap-8">
            <BrandHeader />
            <div className="h-6 w-px bg-outline/20 mx-2 hidden md:block" />
            <div className="flex items-center gap-4">
              <span className={`text-[10px] font-black uppercase tracking-widest transition-colors ${!isSwarmMode ? 'text-primary' : 'text-on-surface-variant/40'}`}>Solo Agent</span>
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
            <button 
              onClick={handleStart}
              disabled={isRunning}
              className="flex items-center gap-2 text-primary font-bold hover:bg-white/5 px-3 py-1.5 rounded transition-all disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              Execute Mission
            </button>
            <div className="flex items-center gap-4 border-l border-white/10 pl-6">
              <button className="text-on-surface-variant hover:text-primary transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              <button onClick={() => setShowRawLogs(!showRawLogs)} className={`transition-colors ${showRawLogs ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}>
                <Terminal className="w-5 h-5" />
              </button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 bg-background">
        <div className="p-8 max-w-[1440px] mx-auto grid grid-cols-12 gap-6">
          
          {/* Left Column: Mission Control & Active List */}
          <section className="col-span-12 lg:col-span-8 space-y-6">
            
            {/* Quick Launch Card */}
            <div className="glass-panel p-8 rounded-xl glow-orange">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-headline-md text-headline-md text-on-surface flex items-center gap-3">
                  <Zap className="w-6 h-6 text-primary fill-current" />
                  Quick Launch
                </h2>
                <div className="flex gap-2">
                   <button 
                    onClick={() => setIsWorkflowMode(!isWorkflowMode)}
                    disabled={isRunning}
                    className={`font-label-caps text-[10px] px-3 py-1 rounded border transition-all ${isWorkflowMode ? 'bg-primary/20 border-primary text-primary' : 'bg-white/5 border-white/5 text-on-surface-variant hover:text-on-surface'}`}
                  >
                    {isWorkflowMode ? 'WORKFLOW' : 'SINGLE GOAL'}
                  </button>
                  <span className="font-code-sm text-[10px] text-on-surface-variant px-3 py-1 bg-white/5 rounded border border-white/5 uppercase">MODE: AUTOPILOT_v2</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-8 animate-in fade-in duration-500">
                <div className="flex items-center gap-2 mr-2 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                  <Sparkles className="w-3 h-3" /> Presets:
                </div>
                {!isWorkflowMode ? SINGLE_PRESETS.map((preset) => (
                  <button 
                    key={preset.name}
                    onClick={() => applySinglePreset(preset)}
                    disabled={isRunning}
                    className="text-[10px] font-bold uppercase tracking-widest bg-white/5 text-on-surface-variant hover:text-primary px-3 py-1.5 rounded border border-outline/20 hover:border-primary/30 transition-all flex items-center gap-1.5 group"
                  >
                    <Sparkles className="w-3 h-3 group-hover:animate-pulse" />
                    {preset.name}
                  </button>
                )) : WORKFLOW_PRESETS.map((preset) => (
                  <button 
                    key={preset.name}
                    onClick={() => applyWorkflowPreset(preset)}
                    disabled={isRunning}
                    className="text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded border border-primary/20 transition-all flex items-center gap-1.5 group"
                  >
                    <ListTree className="w-3 h-3 group-hover:rotate-12" />
                    {preset.name}
                  </button>
                ))}
              </div>
              
              <div className="space-y-6">
                {!isSwarmMode ? (
                  <div>
                    <label className="font-label-caps text-[10px] text-on-surface-variant mb-2 block uppercase tracking-wider">Target URL</label>
                    <input 
                      className="w-full bg-surface-container-lowest border border-outline/30 focus:border-primary text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary/20 transition-all font-code-sm text-sm" 
                      placeholder="https://staging.app.vanguard.tech/login" 
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      disabled={isRunning}
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-in slide-in-from-top-2 duration-300">
                    <div className="md:col-span-8">
                      <label className="font-label-caps text-[10px] text-on-surface-variant mb-2 block uppercase tracking-wider flex items-center justify-between">
                        Swarm Target List
                        <span className="text-[8px] opacity-40">ONE URL PER LINE</span>
                      </label>
                      <textarea 
                        className="w-full bg-surface-container-lowest border border-outline/30 focus:border-primary text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary/20 transition-all font-code-sm text-xs min-h-[120px]" 
                        placeholder="https://site-a.com&#10;https://site-b.com"
                        value={swarmUrls}
                        onChange={(e) => setSwarmUrls(e.target.value)}
                        disabled={isRunning}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <label className="font-label-caps text-[10px] text-on-surface-variant mb-2 block uppercase tracking-wider">Concurrency Limit</label>
                      <div className="bg-surface-container-low ring-1 ring-outline/30 dark:ring-outline/20 rounded-lg p-4 flex flex-col items-center justify-center h-[120px]">
                        <span className="text-4xl font-black text-primary mb-2">{maxConcurrent}</span>
                        <input 
                          type="range" 
                          min="1" 
                          max="5" 
                          step="1"
                          value={maxConcurrent}
                          onChange={(e) => setMaxConcurrent(parseInt(e.target.value))}
                          disabled={isRunning}
                          className="w-full accent-primary h-1.5 bg-gray-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer shadow-inner"
                        />
                        <div className="flex justify-between w-full mt-2 px-1 text-[8px] font-bold text-on-surface-variant/40">
                          <span>SOLO</span>
                          <span>SWARM MAX</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {!isWorkflowMode ? (
                  <div className="animate-in fade-in duration-300">
                    <label className="font-label-caps text-[10px] text-on-surface-variant mb-2 block uppercase tracking-wider">Mission Goal</label>
                    <textarea 
                      className="w-full bg-surface-container-lowest border border-outline/30 focus:border-primary text-on-surface py-3 px-4 rounded-lg focus:ring-1 focus:ring-primary/20 transition-all font-body-base text-sm" 
                      placeholder="Perform cross-browser smoke test on auth flow. Validate DOM elements for MFA prompt." 
                      rows={3}
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      disabled={isRunning}
                    ></textarea>
                  </div>
                ) : (
                  <div className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                    <label className="font-label-caps text-[10px] text-on-surface-variant mb-2 block uppercase tracking-wider">Sequential Steps</label>
                    {steps.map((step, idx) => (
                      <div key={idx} className="flex gap-3 group">
                        <div className="flex flex-col items-center">
                          <div className="w-6 h-6 rounded-full bg-surface-container-highest border border-outline/30 flex items-center justify-center text-[10px] font-bold text-primary">
                            {idx + 1}
                          </div>
                          {idx < steps.length - 1 && <div className="w-px h-full bg-white/5 my-1" />}
                        </div>
                        <div className="flex-1 flex gap-2">
                          <input 
                            type="text"
                            value={step}
                            onChange={(e) => updateStep(idx, e.target.value)}
                            placeholder={`Step ${idx + 1} goal...`}
                            className="flex-1 bg-surface-container-lowest border border-outline/30 rounded-lg px-4 py-2 text-sm focus:border-primary transition-all text-on-surface"
                          />
                          <button onClick={() => removeStep(idx)} className="p-2 text-on-surface-variant hover:text-error transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={addStep}
                      className="w-full py-2 border-2 border-dashed border-outline/20 rounded-lg text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:border-primary/50 hover:text-primary transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-3 h-3" /> Add Step
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  {isRunning ? (
                    <button 
                      onClick={handleStop}
                      className="bg-error/10 text-error border border-error/20 px-8 py-3.5 rounded-lg font-bold text-sm flex items-center gap-3 hover:bg-error/20 transition-all active:scale-[0.98]"
                    >
                      <Square className="w-4 h-4 fill-current" />
                      Stop Mission
                    </button>
                  ) : (
                    <button 
                      onClick={handleStart}
                      className="bg-primary-container text-on-primary-fixed px-8 py-3.5 rounded-lg font-bold text-sm flex items-center gap-3 hover:shadow-lg hover:shadow-primary/30 transition-all active:scale-[0.98]"
                    >
                      <Rocket className="w-4 h-4 fill-current" />
                      Launch Autopilot
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-lg border-l-2 border-primary">
                <p className="font-label-caps text-[10px] text-on-surface-variant mb-1 uppercase tracking-widest">Total Missions</p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display-lg text-3xl text-on-surface">{pastRuns.length + (isRunning ? 1 : 0)}</span>
                  <span className="font-code-sm text-[10px] text-primary">Live</span>
                </div>
              </div>
              <div className="glass-panel p-6 rounded-lg">
                <p className="font-label-caps text-[10px] text-on-surface-variant mb-1 uppercase tracking-widest">Success Rate</p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display-lg text-3xl text-on-surface">
                    {pastRuns.length > 0 
                      ? `${((pastRuns.filter(r => r.status === 'success').length / pastRuns.length) * 100).toFixed(1)}%` 
                      : '100%'}
                  </span>
                  <span className="font-code-sm text-[10px] text-emerald-400">Optimal</span>
                </div>
              </div>
              <div className="glass-panel p-6 rounded-lg">
                <p className="font-label-caps text-[10px] text-on-surface-variant mb-1 uppercase tracking-widest">Active Threads</p>
                <div className="flex items-baseline gap-2">
                  <span className="font-display-lg text-3xl text-on-surface">{isSwarmMode ? maxConcurrent : (isRunning ? 1 : 0)}</span>
                  <span className="font-code-sm text-[10px] text-on-surface-variant/40">vCPU/m</span>
                </div>
              </div>
            </div>

            {/* Active Missions / Logs Table */}
            <div className="glass-panel rounded-xl overflow-hidden min-h-[400px] flex flex-col">
              <div className="px-6 py-4 border-b border-outline/20 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-4">
                  <h3 className="font-headline-md text-lg text-on-surface">Execution Timeline</h3>
                  <div className="flex bg-surface-container-low p-1 rounded-lg">
                    <button 
                      onClick={() => setActiveTab('timeline')}
                      className={`px-4 py-1 text-[10px] font-bold uppercase tracking-widest rounded transition-all ${activeTab === 'timeline' ? 'bg-primary text-on-primary shadow-lg' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                      Logs
                    </button>
                    <button 
                      onClick={() => setActiveTab('diagnostics')}
                      className={`px-4 py-1 text-[10px] font-bold uppercase tracking-widest rounded transition-all flex items-center gap-2 ${activeTab === 'diagnostics' ? 'bg-primary text-on-primary shadow-lg' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                      Errors {consoleLogs.length > 0 && <span className="bg-white/20 px-1 rounded text-[8px]">{consoleLogs.length}</span>}
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isRunning && <span className="living-dot"></span>}
                  <span className="font-code-sm text-[10px] text-on-surface-variant uppercase">{isRunning ? 'Streaming...' : 'Idle'}</span>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-thin">
                {activeTab === 'timeline' ? (
                  <>
                    {logs.length === 0 && !isSwarmMode && (
                      <div className="h-full flex flex-col items-center justify-center text-on-surface-variant/20 py-20">
                        <Terminal className="w-12 h-12 mb-4" />
                        <p className="font-code-sm text-sm uppercase tracking-widest">Waiting for mission launch...</p>
                      </div>
                    )}
                    
                    {isSwarmMode && swarmRuns.length > 0 && (
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-500">
                       {swarmRuns.map((run) => (
                         <div key={run.id} className="glass-panel p-4 rounded-lg border-white/5 flex flex-col gap-3">
                           <div className="flex justify-between items-center">
                             <div className="flex items-center gap-2">
                               {run.status === 'running' ? <Loader2 className="w-3 h-3 text-primary animate-spin" /> : 
                                run.status === 'success' ? <CheckCircle className="w-3 h-3 text-emerald-500" /> :
                                <XCircle className="w-3 h-3 text-error" />}
                               <span className="font-code-sm text-[10px] text-on-surface truncate max-w-[120px]">{run.url}</span>
                             </div>
                             <span className="text-[9px] font-bold text-on-surface-variant bg-white/5 px-2 py-0.5 rounded">{run.status.toUpperCase()}</span>
                           </div>
                           <div className="aspect-video bg-black/40 rounded overflow-hidden relative border border-white/5">
                             {run.screenshot ? <img src={run.screenshot} className="w-full h-full object-cover" /> : <Eye className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/10" />}
                             <div className="absolute bottom-0 left-0 h-0.5 bg-primary transition-all" style={{ width: `${run.progress}%` }} />
                           </div>
                         </div>
                       ))}
                     </div>
                    )}

                    <AnimatePresence initial={false}>
                      {logs.map((log) => (
                        <motion.div
                          key={log.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="mb-4"
                        >
                          {log.type === 'action' && (
                            <div className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-3 rounded-lg">
                              <MousePointer2 className="w-4 h-4 text-primary mt-0.5" />
                              <div className="flex-1">
                                <p className="text-sm text-on-surface">{log.message?.replace('Executing: ', '')}</p>
                                <p className="text-[10px] font-code-sm text-on-surface-variant opacity-60 mt-1 uppercase">ACTION EXECUTED</p>
                              </div>
                            </div>
                          )}

                          {log.type === 'decision' && (
                            <div className="bg-surface-container-low border border-white/10 p-4 rounded-lg ml-6">
                              <div className="flex items-start gap-3">
                                <BrainCircuit className="w-4 h-4 text-primary shrink-0 mt-1" />
                                <div>
                                  <p className="text-sm text-on-surface italic opacity-90 leading-relaxed">"{log.data.action_data?.reason || log.data.reason}"</p>
                                  <div className="flex flex-wrap gap-2 mt-3">
                                    <span className="text-[9px] font-bold bg-primary text-on-primary px-2 py-0.5 rounded">{log.data.action_data?.action || log.data.action}</span>
                                    {log.data.action_data?.element_id && <span className="text-[9px] font-code-sm bg-white/5 text-on-surface-variant px-2 py-0.5 rounded border border-white/10"># {log.data.action_data.element_id}</span>}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {log.type === 'assertion' && (
                            <div className={`p-4 rounded-lg border ml-6 my-2 ${log.passed ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-error/5 border-error/20 text-error'}`}>
                              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider mb-2">
                                {log.passed ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                                Assertion {log.passed ? 'Passed' : 'Failed'}
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-[11px] font-code-sm opacity-80">
                                <div><span className="opacity-50">EXPECTED:</span> {log.expected}</div>
                                <div><span className="opacity-50">ACTUAL:</span> {log.actual}</div>
                              </div>
                            </div>
                          )}

                          {log.type === 'done' && (
                            <div className={`mt-8 p-6 rounded-xl border-t-4 flex items-start gap-4 ${log.data?.success ? 'bg-emerald-500/5 border-emerald-500/50' : 'bg-error/5 border-error/50'}`}>
                              {log.data?.success ? <CheckCircle className="w-6 h-6 text-emerald-500" /> : <XCircle className="w-6 h-6 text-error" />}
                              <div className="flex-1">
                                <h4 className={`font-bold text-lg ${log.data?.success ? 'text-emerald-400' : 'text-error'}`}>{log.data?.success ? 'MISSION ACCOMPLISHED' : 'MISSION FAILED'}</h4>
                                <p className="text-sm text-on-surface-variant mt-1">{log.data?.reason}</p>
                                <div className="mt-4 flex gap-3">
                                   <Link 
                                    href={`/report/${runId || currentRunIdRef.current}`}
                                    target="_blank"
                                    className="bg-white/5 hover:bg-white/10 text-on-surface text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded border border-white/10 flex items-center gap-2 transition-all"
                                  >
                                    <FileText className="w-3.5 h-3.5" /> Open Intelligence Report
                                  </Link>
                                </div>
                              </div>
                            </div>
                          )}

                          {showRawLogs && log.type === 'log' && (
                            <div className="font-code-sm text-[11px] text-on-surface-variant/40 px-6 py-1 border-l border-white/5 ml-2">
                              {log.message}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </>
                ) : (
                  <div className="space-y-4">
                    {bugReport && (
                      <div className="bg-error/5 border border-error/20 p-5 rounded-xl">
                        <div className="flex items-center gap-2 text-error font-bold text-xs uppercase tracking-widest mb-3">
                          <Bug className="w-4 h-4" /> AI Diagnostics
                        </div>
                        <p className="text-sm text-on-surface-variant leading-relaxed whitespace-pre-wrap font-sans">{bugReport}</p>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Browser Console</h4>
                      {consoleLogs.length === 0 ? (
                        <div className="py-10 text-center text-on-surface-variant/20 italic text-xs">No console exceptions detected.</div>
                      ) : (
                        consoleLogs.map(log => (
                          <div key={log.id} className="p-3 bg-white/[0.02] border border-white/5 rounded flex gap-3">
                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${log.level === 'error' ? 'bg-error' : 'bg-warning'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="font-code-sm text-[11px] text-on-surface opacity-80 break-all">{log.message}</p>
                              <p className="text-[9px] text-on-surface-variant mt-1 uppercase tracking-tighter">{log.level} • {new Date(log.timestamp).toLocaleTimeString()}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
                <div ref={logsEndRef} />
              </div>
            </div>
          </section>

          {/* Right Column: Vision & Activity */}
          <section className="col-span-12 lg:col-span-4 space-y-6">
            
            {/* Live Vision Feed Card */}
            <div className="glass-panel rounded-xl overflow-hidden aspect-video relative group border-white/5">
              <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent z-10 flex justify-between items-center">
                <span className="font-label-caps text-[10px] text-white/60 flex items-center gap-2 uppercase tracking-widest">
                  <Eye className="w-3 h-3" /> Live Vision
                </span>
                {isRunning && <span className="text-[9px] font-bold text-primary animate-pulse uppercase tracking-tighter">HD UPLINK ACTIVE</span>}
              </div>
              
              <div className="w-full h-full bg-[#0d0e0f] flex items-center justify-center">
                {currentImage ? (
                  <img src={currentImage} alt="Vision Feed" className="w-full h-full object-contain" />
                ) : (
                  <div className="flex flex-col items-center text-white/10">
                    {isRunning ? <Loader2 className="w-10 h-10 animate-spin mb-3" /> : <Eye className="w-12 h-12 mb-3" />}
                    <p className="font-code-sm text-[10px] uppercase tracking-widest">{isRunning ? 'Syncing...' : 'Feed Offline'}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity Panel */}
            <div className="glass-panel p-6 rounded-xl flex flex-col min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-headline-md text-lg text-on-surface">Mission History</h3>
                <History className="w-4 h-4 text-on-surface-variant" />
              </div>
              
              <div className="space-y-4 flex-1 overflow-y-auto scrollbar-hide">
                {pastRuns.length === 0 ? (
                  <div className="py-20 text-center text-on-surface-variant/20 italic text-xs">No mission data archived.</div>
                ) : (
                  pastRuns.slice(0, 5).map((run) => (
                    <div 
                      key={run.id}
                      onClick={() => loadReplay(run.id)}
                      className={`p-4 rounded-lg bg-surface-container-low border transition-all cursor-pointer group ${selectedRunId === run.id ? 'border-primary/50 bg-primary/5' : 'border-outline/20 hover:border-outline/40'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-code-sm text-[10px] text-primary uppercase">ID: {run.id.split('-')[0]}</span>
                        <span className={`font-label-caps text-[8px] px-2 py-0.5 rounded border ${run.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-error/10 text-error border-error/20'}`}>
                          {run.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-on-surface truncate font-body-base">{run.goal}</p>
                      <div className="flex justify-between mt-3 text-[9px] font-code-sm text-on-surface-variant/40">
                        <span>{new Date(run.createdAt || Date.now()).toLocaleTimeString()}</span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <Link href={`/report/${run.id}`} target="_blank" className="hover:text-primary" onClick={e => e.stopPropagation()}><FileText className="w-3 h-3" /></Link>
                           <button onClick={e => deleteRun(run.id, e)} className="hover:text-error"><Trash2 className="w-3 h-3" /></button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <Link 
                href="/history" 
                className="w-full mt-6 py-3 font-label-caps text-[10px] text-center text-on-surface-variant border border-outline/20 hover:bg-surface-container-highest/20 rounded-lg transition-all uppercase tracking-widest"
              >
                View Full Archive
              </Link>
            </div>

            {/* System Health Widget */}
            <div className="glass-panel p-6 rounded-xl border-l-2 border-primary">
              <h4 className="font-label-caps text-[10px] text-on-surface-variant mb-4 uppercase tracking-wider">System Health</h4>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] mb-1.5 font-code-sm">
                    <span className="text-on-surface opacity-60">CPU INFRASTRUCTURE</span>
                    <span className="text-primary">42%</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[42%] transition-all duration-1000"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] mb-1.5 font-code-sm">
                    <span className="text-on-surface opacity-60">MEMORY ALLOCATION</span>
                    <span className="text-primary">8.2GB</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-[65%] transition-all duration-1000"></div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  </div>
);
}

export default function AutopilotDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <AutopilotContent />
    </Suspense>
  );
}
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Rocket, 
  BrainCircuit, 
  History, 
  Filter, 
  Settings, 
  Plus, 
  Activity, 
  Zap,
  Menu
} from 'lucide-react';

interface SidebarProps {
  onNewMission?: () => void;
  isSwarmMode?: boolean;
  setIsSwarmMode?: (val: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export function Sidebar({ onNewMission, isSwarmMode, setIsSwarmMode, isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* Background spacer to push content when fixed sidebar is open */}
      <div className={`transition-all duration-300 ease-in-out h-screen flex-shrink-0 ${isCollapsed ? 'w-[72px]' : 'w-64'}`} />
      
      <aside className={`transition-all duration-300 ease-in-out h-[calc(100vh-64px)] fixed left-0 top-16 bg-surface-container-lowest/80 backdrop-blur-3xl border-r border-outline/20 flex flex-col py-6 gap-unit z-50 overflow-y-auto overflow-x-hidden scrollbar-hide ${isCollapsed ? 'w-[72px]' : 'w-64'}`}>
        
        <nav className="flex-1 flex flex-col gap-1 px-3">
          {setIsSwarmMode ? (
            <button 
              onClick={() => setIsSwarmMode(false)}
              title="Launch Pad"
              className={`h-12 flex items-center transition-all duration-200 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} ${isActive('/autopilot') && !isSwarmMode ? 'text-primary bg-primary/10 font-bold' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
            >
              <Rocket className={`w-5 h-5 flex-shrink-0 ${isActive('/autopilot') && !isSwarmMode ? 'fill-current' : ''}`} />
              {!isCollapsed && <span className="font-body-base whitespace-nowrap">Launch Pad</span>}
            </button>
          ) : (
            <Link 
              href="/autopilot"
              title="Launch Pad"
              className={`h-12 flex items-center transition-all duration-200 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} ${isActive('/autopilot') ? 'text-primary bg-primary/10 font-bold' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
            >
              <Rocket className={`w-5 h-5 flex-shrink-0 ${isActive('/autopilot') ? 'fill-current' : ''}`} />
              {!isCollapsed && <span className="font-body-base whitespace-nowrap">Launch Pad</span>}
            </Link>
          )}

          {setIsSwarmMode ? (
            <button 
              onClick={() => setIsSwarmMode(true)}
              title="Swarm Control"
              className={`h-12 flex items-center transition-all duration-200 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} ${isSwarmMode ? 'text-primary bg-primary/10 font-bold' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
            >
              <BrainCircuit className={`w-5 h-5 flex-shrink-0 ${isSwarmMode ? 'fill-current' : ''}`} />
              {!isCollapsed && <span className="font-body-base whitespace-nowrap">Swarm Control</span>}
            </button>
          ) : (
            <button 
              className={`h-12 flex items-center transition-all duration-200 opacity-50 cursor-not-allowed rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} text-on-surface-variant`}
              disabled
              title="Swarm Control"
            >
              <BrainCircuit className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="font-body-base whitespace-nowrap">Swarm Control</span>}
            </button>
          )}

          <Link 
            href="/analytics" 
            title="Analytics"
            className={`h-12 flex items-center transition-all duration-200 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} ${isActive('/analytics') ? 'text-primary bg-primary/10 font-bold' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
          >
            <Activity className={`w-5 h-5 flex-shrink-0 ${isActive('/analytics') ? 'fill-current' : ''}`} />
            {!isCollapsed && <span className="font-body-base whitespace-nowrap">Analytics</span>}
          </Link>

          <Link 
            href="/history" 
            title="Mission History"
            className={`h-12 flex items-center transition-all duration-200 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'} ${isActive('/history') ? 'text-primary bg-primary/10 font-bold' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
          >
            <History className={`w-5 h-5 flex-shrink-0 ${isActive('/history') ? 'fill-current' : ''}`} />
            {!isCollapsed && <span className="font-body-base whitespace-nowrap">Mission History</span>}
          </Link>

          <div className="my-2 h-px bg-outline/10 mx-4" />

          <button 
            title="Integrations"
            className={`h-12 text-on-surface-variant hover:text-on-surface flex items-center transition-all duration-200 hover:bg-white/5 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'}`}
          >
            <Filter className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="font-body-base whitespace-nowrap">Integrations</span>}
          </button>
          <button 
            title="Settings"
            className={`h-12 text-on-surface-variant hover:text-on-surface flex items-center transition-all duration-200 hover:bg-white/5 rounded-xl ${isCollapsed ? 'justify-center w-12 mx-auto' : 'px-4 gap-4 w-full'}`}
          >
            <Settings className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="font-body-base whitespace-nowrap">Settings</span>}
          </button>
        </nav>
        
        <div className={`mt-auto px-3 flex flex-col gap-6`}>
          <button 
            onClick={onNewMission}
            title="New Mission"
            className={`transition-all rounded-2xl bg-primary shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center text-black font-black uppercase tracking-widest text-[10px] ${isCollapsed ? 'h-14 w-12 mx-auto' : 'h-14 px-4 gap-3'}`}
          >
            <Plus className="w-6 h-6 flex-shrink-0 stroke-[3]" />
            {!isCollapsed && <span className="whitespace-nowrap">New Mission</span>}
          </button>

          <div className={`flex items-center transition-all ${isCollapsed ? 'justify-center' : 'px-3 gap-3'}`}>
            <div className="h-10 w-10 flex-shrink-0 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline/30">
              <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRcJrUjROmm6qSTwIanIxE7IsKcUJqf1lgqiuxr5a_sYgGyuHkLwYYw8sZBi9lc0IezUv6QczK_GqpWOszujLcNj4Ap3bjAFejJh3XgfILziBKKOoOgFHimObtXwq_Ph1uOAkNAqK3Bjapc_VX55k_ZX7WuwqWidg9uR6krNsylf6HCUuJGVy5q2xf5IF2-P_igpK8snnqrXSCSYT5fXSQUYDqD35ZcJMSGgk0AHk0TX2vr3mwpILm7MpwN5bH1zGzSozkf6PVkLI" alt="Admin" className="object-cover h-full w-full" />
            </div>
            {!isCollapsed && (
              <div className="overflow-hidden">
                <p className="font-label-caps text-[10px] text-on-surface uppercase tracking-wider whitespace-nowrap">Admin</p>
                <p className="font-code-sm text-[10px] text-on-surface-variant opacity-60 whitespace-nowrap">Lead QA Engineer</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export function BrandHeader({ isCollapsed, setIsCollapsed }: { isCollapsed: boolean, setIsCollapsed: (val: boolean) => void }) {
  return (
    <div className="flex items-center gap-4 flex-shrink-0">
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="p-2 -ml-2 rounded-full hover:bg-white/10 text-on-surface-variant transition-colors flex-shrink-0"
      >
        <Menu className="w-6 h-6" />
      </button>
      
      <Link href="/" className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-[0_0_15px_rgba(234,88,12,0.4)] flex-shrink-0">
          <Zap className="text-black w-5 h-5 fill-current" />
        </div>
        <div className="overflow-hidden whitespace-nowrap">
          <h1 className="font-serif text-lg text-primary tracking-tight leading-none">QA Autopilot</h1>
          <p className="font-label-caps text-[8px] text-on-surface-variant/60 tracking-[0.05em] uppercase mt-0.5">MISSION CONTROL</p>
        </div>
      </Link>
    </div>
  );
}

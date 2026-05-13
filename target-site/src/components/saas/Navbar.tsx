import Link from 'next/link';
import { BrainCircuit, ChevronDown } from 'lucide-react';

export function Navbar() {
  return (
    <div className="sticky top-6 z-50 px-6 w-full max-w-[1200px] mx-auto mb-10">
      <header className="relative mx-auto bg-white/70 backdrop-blur-xl border border-slate-200/80 shadow-sm rounded-full h-16 flex items-center px-4 transition-all">
        
        {/* Left: Logo */}
        <div className="flex flex-1 justify-start">
          <Link href="/" className="flex items-center gap-2.5 group pl-1">
            <div className="p-1.5 bg-[#9abcc0] text-[#1f1f2e] rounded-full shadow-md group-hover:scale-105 transition-transform">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <span className="font-bold text-[16px] text-slate-800 tracking-tight">QA Autopilot</span>
          </Link>
        </div>
        
        {/* Center: Absolute Links */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block">
          <nav className="flex items-center gap-1.5 bg-slate-100/80 rounded-full p-1.5 border border-slate-200/60 shadow-inner">
            <Link href="/" className="px-5 py-1.5 text-[13px] font-semibold text-slate-500 hover:text-slate-900 hover:bg-white hover:shadow-sm rounded-full transition-all">Home</Link>
            <Link href="/autopilot" className="px-5 py-1.5 text-[13px] font-semibold text-slate-500 hover:text-slate-900 hover:bg-white hover:shadow-sm rounded-full transition-all">Autopilot</Link>
            <Link href="/history" className="px-5 py-1.5 text-[13px] font-semibold text-slate-500 hover:text-slate-900 hover:bg-white hover:shadow-sm rounded-full transition-all">History</Link>
            <Link href="/analytics" className="px-5 py-1.5 text-[13px] font-semibold text-slate-500 hover:text-slate-900 hover:bg-white hover:shadow-sm rounded-full transition-all">Analytics</Link>
          </nav>
        </div>
        
        {/* Right: Actions */}
        <div className="flex flex-1 justify-end items-center gap-3">
          <Link href="https://github.com" target="_blank" className="hidden sm:flex items-center justify-center w-9 h-9 text-slate-400 hover:text-slate-700 transition-colors bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-200/50">
            <GithubIcon className="w-4 h-4" />
          </Link>
          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>
          <Link href="/login" className="text-[13px] font-semibold text-slate-600 hover:text-slate-900 transition-colors px-2">
            Sign In
          </Link>
          <Link href="/autopilot" className="bg-[#1f1f2e] hover:bg-[#333344] text-white px-5 py-2.5 rounded-full font-medium text-[13px] transition-all shadow-md">
            Dashboard
          </Link>
        </div>
      </header>
    </div>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

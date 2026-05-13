'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, Zap, User, Mail, Lock, ChevronLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-background text-on-background font-sans selection:bg-primary/30 flex flex-col relative overflow-hidden">
      
      {/* Cinematic Background Grid */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--outline-variant)_1px,transparent_1px),linear-gradient(to_bottom,var(--outline-variant)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />
      </div>

      {/* Header Link */}
      <div className="relative z-10 p-8 flex justify-between items-center w-full">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20 group-hover:bg-primary/20 transition-all">
            <ChevronLeft className="w-4 h-4 text-primary group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant/40 group-hover:text-primary transition-colors">Abort to Nexus</span>
        </Link>
        <div className="flex items-center gap-4">
           <ThemeToggle />
           <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-[9px] font-black text-primary uppercase tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Node: Active
           </div>
        </div>
      </div>

      <main className="flex-1 flex items-center justify-center relative z-10 px-6 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[480px] glass-panel p-8 md:p-12 relative"
        >
          {/* Accent glow corner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
          
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-2xl border border-primary/20 mb-6 shadow-[0_0_20px_rgba(234,88,12,0.1)]">
              <BrainCircuit className="w-8 h-8 text-primary shadow-[0_0_15px_rgba(234,88,12,0.4)]" />
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-on-surface uppercase mb-3 leading-tight">
              Join the <span className="text-primary italic">Swarm.</span>
            </h1>
            <p className="text-[9px] text-on-surface-variant/60 font-label-caps tracking-[0.15em] uppercase">
              ENLIST IN THE AUTONOMOUS QA REVOLUTION
            </p>
          </div>
          
          <form className="space-y-6 mb-10">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant/40 ml-1">
                <User className="w-3.5 h-3.5 text-primary/60" /> Agent Handle (Full Name)
              </label>
              <input 
                type="text" 
                placeholder="Operator Zero"
                className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface placeholder:text-on-surface-variant/40 shadow-inner"
              />
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant/40 ml-1">
                <Mail className="w-3.5 h-3.5 text-primary/60" /> Sublink Address (Email)
              </label>
              <input 
                type="email" 
                placeholder="operator@swarm.io"
                className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface placeholder:text-on-surface-variant/40 shadow-inner"
              />
            </div>
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant/40 ml-1">
                <Lock className="w-3.5 h-3.5 text-primary/60" /> Cryptographic Key (Password)
              </label>
              <input 
                type="password" 
                placeholder="••••••••"
                className="w-full bg-surface-container-low border border-outline/20 rounded-xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all text-on-surface placeholder:text-on-surface-variant/40 shadow-inner"
              />
            </div>
            
            <button 
              type="button"
              className="w-full flex items-center justify-center gap-3 bg-primary text-on-primary px-8 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(234,88,12,0.3)] hover:bg-primary/90 active:scale-[0.98] group mt-4"
            >
              Initialize Onboarding <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
          
          <div className="relative mb-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-[9px] font-black uppercase tracking-[0.3em]">
              <span className="bg-surface-container-highest px-4 text-on-surface-variant/40">Unified Auth Protocols</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 bg-surface-container-low border border-outline/20 hover:bg-surface-container-highest rounded-xl px-4 py-3.5 text-[10px] font-black uppercase tracking-widest text-on-surface transition-all active:scale-95">
              <GithubIcon className="w-4 h-4 text-primary/60" /> GitHub
            </button>
            <button className="flex items-center justify-center gap-2 bg-surface-container-low border border-outline/20 hover:bg-surface-container-highest rounded-xl px-4 py-3.5 text-[10px] font-black uppercase tracking-widest text-on-surface transition-all active:scale-95">
              <GoogleIcon className="w-4 h-4" /> Google
            </button>
          </div>
          
          <div className="mt-10 text-center text-[10px] font-bold text-on-surface-variant/30 uppercase tracking-[0.2em]">
            Existing Operator? <Link href="/login" className="text-primary hover:text-primary-container transition-colors ml-1 underline decoration-primary/20 underline-offset-4">Resume Session</Link>
          </div>
          
        </motion.div>
      </main>

      {/* Footer System Status */}
      <footer className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-center text-on-surface-variant/20 font-code-sm text-[9px] uppercase tracking-[0.3em] gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-primary/60" />
            Distributed Swarm V2.4
          </div>
        </div>
        <p className="text-center md:text-right">&copy; 2026 QA Autopilot Intelligence • All rights reserved</p>
      </footer>
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path fill="#ea580c" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#ea580c" opacity="0.8" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#ea580c" opacity="0.6" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#ea580c" opacity="0.4" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

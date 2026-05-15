'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  const blurFadeIn = {
    hidden: { opacity: 0, y: 20, filter: 'blur(10px)' },
    visible: { 
      opacity: 1, 
      y: 0, 
      filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  return (
    <div className="font-body-lg text-on-surface selection:bg-primary/30">
      
      {/* Top Navigation */}
      <motion.nav 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 w-full z-50 bg-surface/40 backdrop-blur-[40px] border-b border-outline/20"
      >
        <div className="flex justify-between items-center px-xl py-md max-w-container-max mx-auto relative">
          <div className="text-headline-md font-headline-md text-on-surface tracking-tight z-10">
            QA Autopilot
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 hidden md:flex gap-lg items-center">
            <Link href="#architecture" className="text-on-surface-variant font-body-lg hover:text-on-surface transition-colors">Architecture</Link>
            <Link href="#features" className="text-on-surface-variant font-body-lg hover:text-on-surface transition-colors">Features</Link>
            <Link href="#tools" className="text-on-surface-variant font-body-lg hover:text-on-surface transition-colors">Tools</Link>
          </div>

          <div className="flex items-center gap-4 z-10">
            <div className="flex items-center gap-6 border-r border-outline/20 pr-6 mr-2">
              <Link href="/login" className="hidden sm:block text-on-surface-variant font-body-lg hover:text-on-surface transition-colors">
                Log In
              </Link>
              <Link href="/signup" className="bg-primary text-on-primary px-lg py-sm rounded-full font-bold shadow-[0_0_20px_rgba(234,88,12,0.4)] active:scale-95 transition-all text-sm">
                Sign Up
              </Link>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <header className="relative h-screen flex items-end overflow-hidden">
        {/* Video Background - Full brightness */}
        <video autoPlay className="absolute inset-0 w-full h-full object-cover object-top" loop muted playsInline>
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_094145_4a271a6c-3869-4f1c-8aa7-aeb0cb227994.mp4" type="video/mp4" />
        </video>
        
        {/* Hero Content Layout - Bottom Left Aligned */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-container-max mx-auto px-xl pb-16 md:pb-20"
        >
          <div className="max-w-3xl text-left">
            <motion.div variants={blurFadeIn} className="inline-flex items-center gap-sm bg-black/20 backdrop-blur-md px-lg py-sm rounded-full border border-white/20 mb-lg">
              <span className="living-dot"></span>
              <span className="text-label-caps text-primary tracking-widest uppercase">AUTONOMOUS ENGINE ACTIVE</span>
            </motion.div>
            
            <motion.h1 variants={blurFadeIn} className="font-display-lg text-display-lg md:text-7xl text-white mb-lg text-glow tracking-tighter drop-shadow-2xl">
                Autonomous browser testing that actually works.
            </motion.h1>
            
            <motion.p variants={blurFadeIn} className="text-body-base md:text-lg text-white mb-xl max-w-2xl leading-relaxed drop-shadow-lg opacity-90">
                Deploy LLM-driven agents that navigate, test, and self-heal your browser suites in real-time.
            </motion.p>
            
            <motion.div variants={blurFadeIn} className="flex flex-col sm:flex-row items-center justify-start gap-lg">
              <Link href="/autopilot" className="w-full sm:w-auto bg-primary text-on-primary px-xl py-lg rounded-full font-bold text-lg shadow-[0_0_30px_rgba(234,88,12,0.4)] hover:scale-105 active:scale-95 transition-all text-center">
                  Launch Autopilot
              </Link>
              <button className="w-full sm:w-auto glass-card text-on-surface px-xl py-lg rounded-full font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-sm">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Watch Demo
              </button>
            </motion.div>
          </div>
        </motion.div>
      </header>

      {/* Features Section */}
      <section id="features" className="py-xl relative overflow-hidden bg-background">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-container-max mx-auto px-lg"
        >
          <div className="mb-xl text-center md:text-left">
            <motion.h2 variants={blurFadeIn} className="font-display-lg text-display-lg text-on-surface mb-md font-bold">Built for Technical Teams</motion.h2>
            <motion.div variants={blurFadeIn} className="w-24 h-1 bg-primary rounded-full md:mx-0 mx-auto"></motion.div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {/* Card 1 */}
            <motion.div variants={blurFadeIn} className="glass-card p-xl rounded-xl flex flex-col gap-md transition-all">
              <div className="text-primary">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Crash-Proof Agent Loop</h3>
              <p className="text-on-surface-variant font-body-lg">
                  Proprietary recursive logic that identifies environment flakes. Our agents don't just fail; they analyze, retry, and report the root cause.
              </p>
            </motion.div>
            
            {/* Card 2 */}
            <motion.div variants={blurFadeIn} className="glass-card p-xl rounded-xl flex flex-col gap-md transition-all">
              <div className="text-primary">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Zero-Maintenance Logic</h3>
              <p className="text-on-surface-variant font-body-lg">
                  Tests that evolve with your UI. AI agents detect DOM shifts dynamically, mapping your frontend's intent rather than static selectors.
              </p>
            </motion.div>
            
            {/* Card 3 */}
            <motion.div variants={blurFadeIn} className="glass-card p-xl rounded-xl flex flex-col gap-md transition-all">
              <div className="text-primary">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface font-bold">Smart Reflexes</h3>
              <p className="text-on-surface-variant font-body-lg">
                  Millisecond reaction times to unexpected pop-ups and network latency. The autopilot adapts to your environment's real-time state.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Hardware Reliability Section */}
      <section id="architecture" className="py-xl bg-surface-container-lowest relative">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="max-w-container-max mx-auto px-lg grid md:grid-cols-2 gap-xl items-center"
        >
          <motion.div variants={blurFadeIn} className="relative aspect-square glass-card rounded-xl overflow-hidden flex items-center justify-center border-none">
            <img 
              alt="Quantum Circuitry Visual" 
              className="absolute inset-0 w-full h-full object-cover" 
              style={{ opacity: 'var(--hardware-image-opacity)' }}
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKVMIMTrWSZBV0fveTCJ1zqlk1eiR7xzFa0NW7885gp6OTXW5DDSOSOhDxmIoyoeI5GOv13QI9xHMh71aiFYmSg2Yfxf9Jy0968akWXErKdNDGw6_9uk6Xlt9uv8ju4kzyydP7aCLcZRHX6pNQuS3MsddANi04U2uJT7kuKC4sLjlJIqX5vKUWj2oJM3rBHBn-hCd1PexwotStpjYZxKiDmhbFydjHu0EB8U-yto04kfAo16x5QGJI4sxtdM7tBe6yLlX_wg1oSfk" 
            />
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-48 h-48 rounded-full border-4 border-primary/30 flex items-center justify-center animate-pulse">
                <svg className="w-24 h-24 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
              </div>
            </div>
          </motion.div>
          
          <div className="flex flex-col gap-md">
            <motion.span variants={blurFadeIn} className="text-label-caps font-label-caps text-primary mb-md block tracking-widest uppercase font-semibold">SYSTEM ARCHITECTURE</motion.span>
            <motion.h2 variants={blurFadeIn} className="font-display-lg text-display-lg text-on-surface mb-lg font-bold">Built on Hardware-Level Reliability</motion.h2>
            <motion.p variants={blurFadeIn} className="text-on-surface-variant font-body-lg mb-xl leading-relaxed">
                Our platform executes on a dedicated infrastructure layer designed specifically for LLM inference at the edge. We ensure that your browser agents operate with deterministic precision even when navigating non-deterministic web applications.
            </motion.p>
            <motion.ul variants={staggerContainer} className="space-y-md">
              <motion.li variants={blurFadeIn} className="flex items-center gap-md text-on-surface font-medium">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Isolated Execution Environments
              </motion.li>
              <motion.li variants={blurFadeIn} className="flex items-center gap-md text-on-surface font-medium">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                GPU-Accelerated Visual Auditing
              </motion.li>
              <motion.li variants={blurFadeIn} className="flex items-center gap-md text-on-surface font-medium">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Real-time Neural Healing
              </motion.li>
            </motion.ul>
          </div>
        </motion.div>
      </section>

      {/* Tools Section */}
      <section id="tools" className="py-24 bg-surface-container-low border-t border-outline/10 relative z-10">
        <div className="max-w-container-max mx-auto px-10">
          <div className="mb-16 text-center md:text-left">
            <span className="text-[12px] font-bold text-primary mb-4 block tracking-[0.2em] uppercase">Developer Ecosystem</span>
            <h2 className="text-4xl md:text-5xl text-on-surface mb-6 font-bold tracking-tight">Built for Engineers</h2>
            <div className="w-24 h-1 bg-primary rounded-full md:mx-0 mx-auto"></div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
             {/* CLI */}
             <div className="glass-card p-8 rounded-2xl border border-outline/20 hover:border-primary/50 transition-all group flex flex-col h-full">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                </div>
                <h4 className="text-xl text-on-surface mb-3 font-bold">QA CLI</h4>
                <p className="text-on-surface-variant text-sm mb-8 flex-grow leading-relaxed">Execute and debug missions directly from your terminal with zero configuration.</p>
                <Link href="#" className="text-primary text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">Documentation <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg></Link>
             </div>

             {/* SDK */}
             <div className="glass-card p-8 rounded-2xl border border-outline/20 hover:border-primary/50 transition-all group flex flex-col h-full">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                   <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
                </div>
                <h4 className="text-xl text-on-surface mb-3 font-bold">Python SDK</h4>
                <p className="text-on-surface-variant text-sm mb-8 flex-grow leading-relaxed">Integrate autopilot agents into your existing Python test suites and pipelines seamlessly.</p>
                <Link href="#" className="text-primary text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">View on PyPI <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg></Link>
             </div>

             {/* Extension */}
             <div className="glass-card p-8 rounded-2xl border border-outline/20 hover:border-primary/50 transition-all group flex flex-col h-full">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                   <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
                </div>
                <h4 className="text-xl text-on-surface mb-3 font-bold">VS Code Extension</h4>
                <p className="text-on-surface-variant text-sm mb-8 flex-grow leading-relaxed">Author and debug missions visually within your favorite IDE with real-time feedback.</p>
                <Link href="#" className="text-primary text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">Marketplace <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg></Link>
             </div>

             {/* CI/CD */}
             <div className="glass-card p-8 rounded-2xl border border-outline/20 hover:border-primary/50 transition-all group flex flex-col h-full">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                   <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                </div>
                <h4 className="text-xl text-on-surface mb-3 font-bold">CI/CD Pipeline</h4>
                <p className="text-on-surface-variant text-sm mb-8 flex-grow leading-relaxed">Native plugins for GitHub Actions, GitLab, and Jenkins for autonomous regression.</p>
                <Link href="#" className="text-primary text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">Integrations <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg></Link>
             </div>
          </div>
        </div>
      </section>


      {/* CTA Section */}
      <section className="py-xl relative">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto px-lg text-center glass-card py-xl rounded-2xl relative overflow-hidden"
        >
          {/* Decorative Glow */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/20 blur-[100px] rounded-full"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-primary/20 blur-[100px] rounded-full"></div>
          
          <motion.h2 
            variants={blurFadeIn} 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            className="font-display-lg text-display-lg text-on-surface mb-md relative z-10 font-bold"
          >
            Ready to automate your quality?
          </motion.h2>
          
          <motion.p 
            variants={blurFadeIn} 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            className="font-body-lg text-on-surface-variant mb-xl relative z-10"
          >
            Join 500+ engineering teams shipping bug-free code with autonomous agents.
          </motion.p>
          
          <motion.div 
            variants={blurFadeIn} 
            initial="hidden" 
            whileInView="visible" 
            viewport={{ once: true }} 
            className="flex flex-col sm:flex-row items-center justify-center gap-md relative z-10"
          >
            <Link 
              href="/autopilot" 
              className="w-full sm:w-auto bg-primary text-on-primary px-xl py-lg rounded-full font-bold text-lg shadow-[0_0_30px_rgba(234,88,12,0.5)] hover:scale-105 active:scale-95 transition-all"
            >
                Launch Autopilot
            </Link>
            <button 
              className="w-full sm:w-auto glass-card text-on-surface px-xl py-lg rounded-full font-bold text-lg hover:bg-white/10 transition-all"
            >
                Talk to Sales
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-container-lowest w-full py-xl border-t border-outline/20">
        <div className="flex flex-col md:flex-row justify-between items-center px-xl max-w-container-max mx-auto gap-md">
          <div className="text-headline-md font-headline-md font-bold text-on-surface">QA Autopilot</div>
          <div className="text-on-surface-variant font-body-sm text-body-sm">
            © 2026 QA Autopilot. Autonomous Intelligence.
          </div>
          <div className="flex gap-lg">
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-body-sm text-body-sm" href="#">Privacy Policy</Link>
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-body-sm text-body-sm" href="#">Terms of Service</Link>
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-body-sm text-body-sm" href="#">Status</Link>
            <Link className="text-on-surface-variant hover:text-primary transition-colors font-body-sm text-body-sm" href="#">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

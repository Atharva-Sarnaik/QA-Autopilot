'use client';
import { useSearchParams } from 'next/navigation';
import { NavLink } from '@/components/NavLink';
import { V1_Button } from '@/components/V1_Elements';
import { V2_Button } from '@/components/V2_Elements';
import { Suspense } from 'react';

function HomeContent() {
  const searchParams = useSearchParams();
  const version = searchParams.get('version') || '1';

  return (
    <div className="flex flex-col space-y-16 animate-fade-in-up pb-24">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30"></div>
        
        <div className="relative px-8 py-24 sm:px-16 sm:py-32 lg:px-24 flex flex-col items-start justify-center min-h-[60vh]">
          <span className="inline-flex items-center rounded-full bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-400 ring-1 ring-inset ring-blue-500/20 mb-6">
            New Collection 2026
          </span>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl mb-6 max-w-3xl">
            Redefining <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Semantic</span> Quality Assurance.
          </h1>
          <p className="max-w-xl text-lg sm:text-xl text-slate-300 mb-10 leading-relaxed">
            Experience the ultimate testbed for AI-driven E2E testing agents. Navigate through complex DOM structures, chaotic CSS, and heavy visual noise without writing a single fragile selector.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            {version === '1' ? (
              <NavLink href="/shop" id="home-shop-btn" aria-label="Go to Shop" className="inline-flex justify-center items-center px-8 py-4 bg-blue-600 text-white rounded text-lg shadow-blue-500/25 shadow-xl hover:shadow-blue-500/40 transition-all">
                Browse the Collection
              </NavLink>
            ) : (
              <V2_Button href={searchParams.get('version') ? `/shop?version=${searchParams.get('version')}` : '/shop'}>
                Browse the Collection
              </V2_Button>
            )}
            
            <a href="#learn-more" className="inline-flex justify-center items-center px-8 py-4 text-base font-medium text-white glass hover:bg-white/10 transition-colors rounded-md">
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Feature Grid (Noise) */}
      <section id="learn-more" className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        {[
          { title: 'Resilient Navigation', icon: '🧭', desc: 'Agents click bounding boxes, not CSS selectors.' },
          { title: 'Vision Enabled', icon: '👁️', desc: 'LLMs parse the screen just like a real user would.' },
          { title: 'Chaos Tested', icon: '🌪️', desc: 'Withstands completely randomized DOM structures.' }
        ].map((feature, i) => (
          <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="text-4xl mb-4">{feature.icon}</div>
            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-slate-500">{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* Version Switcher */}
      <div className="mx-auto text-sm text-slate-500 border border-slate-200 p-6 rounded-xl bg-white shadow-sm inline-flex flex-col items-center">
        <p className="mb-4 text-base">Current Operating Mode: <strong className="text-slate-900 bg-slate-100 px-2 py-1 rounded">V{version}</strong></p>
        <div className="flex gap-4">
          <a href="/?version=1" className="px-4 py-2 bg-slate-100 text-blue-600 font-medium rounded-lg hover:bg-slate-200 transition-colors">Switch to V1 (Standard)</a>
          <a href="/?version=2" className="px-4 py-2 bg-red-50 text-red-600 font-medium rounded-lg hover:bg-red-100 transition-colors">Switch to V2 (Mutated)</a>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading QA Sandbox...</div>}>
      <HomeContent />
    </Suspense>
  );
}

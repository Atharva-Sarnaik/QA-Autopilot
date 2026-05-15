'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Shield, 
  Bell, 
  History, 
  Save, 
  ChevronRight, 
  Globe, 
  Zap, 
  Trash2, 
  Clock,
  Layout,
  Smartphone,
  Mail,
  RefreshCw,
  FileText
} from 'lucide-react';
import { Sidebar, BrandHeader } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';

const categories = [
  { id: 'profile', name: 'My Workspace', icon: User, description: 'Personalize your testing environment identity.' },
  { id: 'sentinel', name: 'Sentinel Schedule', icon: Shield, description: 'Manage autonomous monitoring intervals.' },
  { id: 'reports', name: 'Report Preferences', icon: FileText, description: 'Customize AI diagnostic styles and detail.' },
  { id: 'notifications', name: 'Alert Channels', icon: Bell, description: 'Where should we send bug alerts?' },
  { id: 'maintenance', name: 'Auto-Archive', icon: History, description: 'Manage historical data retention.' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1200);
  };

  return (
    <div className="flex h-screen bg-background text-on-surface overflow-hidden selection:bg-primary/30 font-sans">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      
      <main className="flex-1 flex flex-col overflow-y-auto pt-16">
        {/* Top Header */}
        <header className="fixed top-0 left-0 w-full h-16 border-b border-outline/10 flex items-center justify-between px-xl bg-background/80 backdrop-blur-md z-[60]">
          <div className="flex items-center gap-12">
            <BrandHeader isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
          </div>
          
          <div className="flex items-center gap-md">
            <ThemeToggle />
            <div className="h-8 w-px bg-outline/10 mx-2" />
            <button 
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-on-primary rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              {saving ? 'SYNCING...' : 'SAVE SETTINGS'}
            </button>
          </div>
        </header>

        <div className="p-xl max-w-container-max mx-auto w-full pb-32">
          {/* Page Title */}
          <div className="flex items-center gap-md mb-12">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/5">
              <Layout className="text-primary w-8 h-8" />
            </div>
            <div>
              <h1 className="font-display-lg text-3xl text-on-surface leading-none italic">Workspace <span className="text-primary">Preferences.</span></h1>
              <p className="font-label-caps text-on-surface-variant text-[10px] tracking-[0.2em] mt-1.5 opacity-60 uppercase">
                Customize your QA Autopilot experience
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
            {/* Nav */}
            <div className="lg:col-span-4 space-y-md">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-4 group ${activeTab === cat.id ? 'bg-surface-container-high border-primary/50 shadow-xl' : 'bg-surface-container-low border-outline/10 hover:border-outline/30'}`}
                >
                  <div className={`p-3 rounded-xl transition-all ${activeTab === cat.id ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-on-surface-variant group-hover:text-primary'}`}>
                    <cat.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className={`text-sm font-bold transition-colors ${activeTab === cat.id ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-on-surface-variant/40 mt-0.5 line-clamp-1">
                      {cat.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card p-xl min-h-[500px]"
                >
                  {activeTab === 'profile' && (
                    <div className="space-y-xl">
                      <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest mb-6">
                        <User className="w-3 h-3" /> Workspace Identity
                      </div>
                      
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-xl">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Workspace Name</label>
                            <input type="text" defaultValue="Atharva's Quality Lab" className="w-full bg-surface-container-low border border-outline/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Preferred Timezone</label>
                            <select className="w-full bg-surface-container-low border border-outline/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50">
                              <option>UTC +5:30 (India)</option>
                              <option>UTC -8:00 (Pacific)</option>
                              <option>UTC +0:00 (London)</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Primary Target Website</label>
                          <input type="text" defaultValue="https://the-internet.herokuapp.com" className="w-full bg-surface-container-low border border-outline/10 rounded-xl px-4 py-3 text-sm font-mono opacity-60" readOnly />
                          <p className="text-[10px] text-on-surface-variant/40 italic ml-1">Website URL is locked to your current project license.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'sentinel' && (
                    <div className="space-y-xl">
                      <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest mb-6">
                        <Clock className="w-3 h-3" /> Autonomous Scan Schedule
                      </div>
                      
                      <div className="grid grid-cols-1 gap-md">
                        {[
                          { label: 'Hyper-Vigilant', time: 'Every 1 Hour', desc: 'Critical for high-traffic production environments.', active: false },
                          { label: 'Standard Guard', time: 'Every 6 Hours', desc: 'Balanced monitoring for staging environments.', active: true },
                          { label: 'Daily Brief', time: 'Once per Day', desc: 'Perfect for stable, internal documentation sites.', active: false },
                        ].map((opt, i) => (
                          <div key={i} className={`p-6 rounded-2xl border transition-all cursor-pointer ${opt.active ? 'bg-primary/5 border-primary/40' : 'bg-surface-container-low border-outline/10 hover:border-outline/30'}`}>
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="text-sm font-bold">{opt.label}</div>
                                <div className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">{opt.time}</div>
                                <div className="text-xs text-on-surface-variant/60 mt-2">{opt.desc}</div>
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${opt.active ? 'border-primary' : 'border-outline/20'}`}>
                                {opt.active && <div className="w-2 h-2 bg-primary rounded-full" />}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'reports' && (
                    <div className="space-y-xl">
                      <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest mb-6">
                        <FileText className="w-3 h-3" /> AI Diagnostic Style
                      </div>
                      
                      <div className="space-y-8">
                        <div className="flex items-center justify-between p-6 rounded-2xl bg-surface-container-highest/50 border border-outline/10">
                          <div>
                            <div className="text-sm font-bold">Deep Technical Breakdown</div>
                            <div className="text-xs text-on-surface-variant/60 mt-1">Includes raw 404 URLs and browser stack traces.</div>
                          </div>
                          <div className="w-12 h-6 rounded-full bg-primary p-1 cursor-pointer flex justify-end">
                            <div className="w-4 h-4 bg-on-primary rounded-full" />
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-6 rounded-2xl bg-surface-container-highest/50 border border-outline/10">
                          <div>
                            <div className="text-sm font-bold">Executive Summaries</div>
                            <div className="text-xs text-on-surface-variant/60 mt-1">AI translates complex bugs into high-level business impact notes.</div>
                          </div>
                          <div className="w-12 h-6 rounded-full bg-surface-container-highest p-1 cursor-pointer">
                            <div className="w-4 h-4 bg-outline/20 rounded-full" />
                          </div>
                        </div>

                        <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex gap-4">
                          <Zap className="w-5 h-5 text-amber-500 mt-1" />
                          <div>
                            <div className="text-sm font-bold text-amber-100">Auto-Suggested Fixes</div>
                            <div className="text-xs text-on-surface-variant/80 mt-1">Sentinels will automatically generate 3-part professional solutions for every bug found.</div>
                            <div className="mt-3 text-[10px] font-black text-amber-500 uppercase tracking-widest">ENABLED BY DEFAULT</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'notifications' && (
                    <div className="space-y-xl">
                      <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest mb-6">
                        <Bell className="w-3 h-3" /> Communication Channels
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-5 bg-surface-container-low border border-outline/10 rounded-2xl">
                          <div className="flex items-center gap-4">
                             <div className="p-3 bg-primary/10 rounded-xl text-primary"><Mail className="w-5 h-5" /></div>
                             <div className="text-sm font-bold">In-App Dashboard Alerts</div>
                          </div>
                          <span className="text-[10px] font-black text-primary uppercase">ACTIVE</span>
                        </div>
                        
                        <div className="flex items-center justify-between p-5 bg-surface-container-low border border-outline/10 rounded-2xl">
                          <div className="flex items-center gap-4">
                             <div className="p-3 bg-surface-container-highest rounded-xl text-on-surface-variant/40"><Smartphone className="w-5 h-5" /></div>
                             <div className="text-sm font-bold text-on-surface-variant/40">Browser Push Notifications</div>
                          </div>
                          <button className="text-[10px] font-black text-on-surface-variant/60 uppercase hover:text-primary transition-colors">ENABLE</button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'maintenance' && (
                    <div className="space-y-xl">
                      <div className="flex items-center gap-2 text-primary font-bold text-[10px] uppercase tracking-widest mb-6">
                        <History className="w-3 h-3" /> Data Retention Protocol
                      </div>
                      
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest ml-1">Auto-Archive Mission History After</label>
                          <select className="w-full bg-surface-container-low border border-outline/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary/50">
                            <option>30 Days (Recommended)</option>
                            <option>90 Days (Enterprise)</option>
                            <option>Never (Manual Deletion Only)</option>
                          </select>
                        </div>

                        <div className="pt-12">
                          <div className="text-rose-500 font-bold text-[10px] uppercase tracking-widest mb-4">Danger Zone</div>
                          <div className="p-6 rounded-2xl border border-rose-500/20 bg-rose-500/5 flex items-center justify-between">
                            <div>
                              <div className="text-sm font-bold">Clear Entire History</div>
                              <div className="text-xs text-on-surface-variant/60 mt-1">Permanently erase all successful and failed missions.</div>
                            </div>
                            <button className="px-5 py-2.5 bg-rose-500/10 text-rose-500 border border-rose-500/20 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">
                              PURGE ARCHIVE
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {saveSuccess && (
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-12 right-12 bg-primary text-on-primary px-8 py-4 rounded-2xl shadow-2xl z-[100] flex items-center gap-3"
            >
              <Zap className="w-5 h-5 fill-current" />
              <div className="text-[10px] font-black uppercase tracking-widest">Workspace Preferences Synced</div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

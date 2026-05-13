import Link from 'next/link';
import { BrainCircuit } from 'lucide-react';

export function Footer() {
  return (
    <footer className="w-full bg-[#fcfbf9] border-t border-slate-200/50 pt-16 pb-8">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <div className="p-1 bg-[#1f1f2e] text-white rounded shadow-sm">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <span className="font-serif text-[18px] text-[#1f1f2e]">QA Autopilot</span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed">
              Automating QA workflows natively in the browser, just like a human would.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-[#1f1f2e] mb-4 text-sm">Product</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Features</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Integrations</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Pricing</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Changelog</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-[#1f1f2e] mb-4 text-sm">Resources</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Documentation</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Blog</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Community</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">GitHub</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-[#1f1f2e] mb-4 text-sm">Company</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">About Us</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Careers</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-[#1f1f2e] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-slate-200/50">
          <p className="text-sm text-slate-400 mb-4 md:mb-0">
            © 2026 QA Autopilot Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-slate-400">
            <Link href="#" className="hover:text-[#1f1f2e] transition-colors"><TwitterIcon className="w-5 h-5" /></Link>
            <Link href="#" className="hover:text-[#1f1f2e] transition-colors"><GithubIcon className="w-5 h-5" /></Link>
            <Link href="#" className="hover:text-[#1f1f2e] transition-colors"><LinkedinIcon className="w-5 h-5" /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  );
}

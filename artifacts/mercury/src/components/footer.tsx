import React from "react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background py-12 md:py-20">
      <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <Link href="/" className="text-2xl font-display font-bold tracking-tighter flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-black">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span>Mercury</span>
          </Link>
          <p className="text-white/50 text-sm max-w-sm mb-6">
            A boutique web development agency building premium digital experiences for ambitious businesses.
          </p>
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} Mercury Agency. All rights reserved.
          </p>
        </div>
        
        <div>
          <h4 className="font-semibold mb-4 text-white">Agency</h4>
          <ul className="space-y-3 text-sm text-white/50">
            <li><Link href="/#services" className="hover:text-cyan-400 transition-colors">Services</Link></li>
            <li><Link href="/#work" className="hover:text-cyan-400 transition-colors">Portfolio</Link></li>
            <li><a href="https://docs.google.com/forms/d/e/1FAIpQLSdQuWpoS0-7IfK3IbZvbAF0ZG9I0hVT6sVawVrGOzBgmLdQfw/viewform?usp=publish-editor" target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition-colors">Start a Project</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 text-white">Client Portal</h4>
          <ul className="space-y-3 text-sm text-white/50">
            <li><Link href="/track" className="hover:text-cyan-400 transition-colors">Track Order</Link></li>
            <li><Link href="/dashboard" className="hover:text-cyan-400 transition-colors">Dashboard</Link></li>
            <li><Link href="/sign-in" className="hover:text-cyan-400 transition-colors">Login</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

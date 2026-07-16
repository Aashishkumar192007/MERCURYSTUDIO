import React from "react";
import { Link } from "wouter";
import { useAuth } from "@clerk/react";
import { cn } from "@/lib/utils";
import { LayoutDashboard, LogOut, Package, ArrowRight, ShieldAlert } from "lucide-react";

export function Navbar() {
  const { isSignedIn, isLoaded } = useAuth();
  
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-white/5">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-display font-bold tracking-tighter flex items-center gap-2 group">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-black">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5 transition-transform group-hover:scale-110">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">Mercury</span>
        </Link>
        
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link href="/#services" className="text-white/70 hover:text-white transition-colors">Services</Link>
          <Link href="/#work" className="text-white/70 hover:text-white transition-colors">Our Work</Link>
          <Link href="/track" className="text-white/70 hover:text-cyan-400 transition-colors">Track Order</Link>
        </nav>

        <div className="flex items-center gap-4">
          {isLoaded && (
            isSignedIn ? (
              <Link href="/dashboard" className="h-10 px-5 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition-colors gap-2">
                Dashboard
              </Link>
            ) : (
              <Link href="/sign-in" className="h-10 px-5 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all">
                Client Login <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}

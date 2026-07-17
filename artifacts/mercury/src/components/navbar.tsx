import React, { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@clerk/react";
import { useMercuryAudio } from "@/components/mercury-audio";
import { ArrowUpRight, Sparkles, Menu, X } from "lucide-react";

export function Navbar() {
  const { isSignedIn, isLoaded } = useAuth();
  const { playHover, playClick } = useMercuryAudio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    playClick();
    setMobileMenuOpen(false);
    if (window.location.pathname === "/") {
      e.preventDefault();
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const navLinks = [
    { href: "/#scroll-explosion", id: "scroll-explosion", label: "Disassembly" },
    { href: "/#services", id: "services", label: "Services" },
    { href: "/#why", id: "why", label: "Why Mercury" },
    { href: "/#work", id: "work", label: "Portfolio" },
    { href: "/#process", id: "process", label: "Process" },
    { href: "/#contact", id: "contact", label: "Contact" },
  ];

  return (
    <>
      <header className="fixed top-6 left-0 right-0 z-50 px-4 md:px-8 pointer-events-none flex justify-center">
        <div className="pointer-events-auto w-full max-w-6xl h-16 px-4 sm:px-8 rounded-full bg-black/75 border border-white/15 backdrop-blur-3xl shadow-[0_15px_50px_rgba(0,0,0,0.85)] flex items-center justify-between transition-all hover:border-cyan-400/40">
          {/* Brand Logo */}
          <Link href="/" onClick={playClick} onMouseEnter={playHover} className="text-xl md:text-2xl font-display font-extrabold tracking-tighter flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-400 via-sky-300 to-blue-600 flex items-center justify-center text-black shadow-[0_0_20px_rgba(0,240,255,0.6)] group-hover:scale-110 transition-transform">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-white/90">
              MERCURY
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-7 text-xs font-mono font-bold tracking-widest uppercase text-white/70">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.id)}
                onMouseEnter={playHover}
                className="hover:text-cyan-400 transition-colors cursor-pointer"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right CTA / Portal Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {isLoaded && (
              isSignedIn ? (
                <Link
                  href="/dashboard"
                  onClick={playClick}
                  onMouseEnter={playHover}
                  className="h-10 px-4 sm:px-5 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono uppercase tracking-wider transition-colors gap-2 border border-white/15"
                >
                  Client Portal
                </Link>
              ) : (
                <>
                  <Link
                    href="/client-login"
                    onClick={playClick}
                    onMouseEnter={playHover}
                    className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-cyan-400 hover:text-cyan-300 transition-colors px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30"
                  >
                    <span>🔐 Client Login</span>
                  </Link>
                  <a
                    href="/#booking"
                    onClick={(e) => handleScrollTo(e, "booking")}
                    onMouseEnter={playHover}
                    className="h-10 px-4 sm:px-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black text-xs font-display font-extrabold tracking-wider uppercase shadow-[0_0_25px_rgba(0,240,255,0.6)] transition-all hover:scale-105 cursor-pointer gap-2 group"
                  >
                    <span className="hidden sm:inline">Start Your Project</span>
                    <span className="sm:hidden">Start</span>
                    <Sparkles className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                  </a>
                </>
              )
            )}
            {/* Mobile Hamburger Menu */}
            <button
              className="xl:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors"
              onClick={() => { playClick(); setMobileMenuOpen((o) => !o); }}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col pt-28 pb-10 px-5 bg-black/95 backdrop-blur-2xl xl:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.id)}
                className="text-white/80 hover:text-cyan-400 text-lg font-mono font-bold uppercase tracking-widest py-4 border-b border-white/10 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/client-login"
              onClick={() => { playClick(); setMobileMenuOpen(false); }}
              className="h-14 flex items-center justify-center rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-400 font-mono text-sm uppercase tracking-widest"
            >
              🔐 Client Login & Queue
            </Link>
            <a
              href="/#booking"
              onClick={(e) => handleScrollTo(e, "booking")}
              className="h-14 flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-black font-display font-extrabold text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(0,240,255,0.4)] gap-2"
            >
              🚀 Start Your Project
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </>
  );
}

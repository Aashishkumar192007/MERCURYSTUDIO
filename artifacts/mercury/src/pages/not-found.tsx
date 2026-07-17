import React from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { MercuryFooter } from "@/components/mercury-footer";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 pt-20">
        <div className="text-center">
          <div className="text-[120px] font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white/10 to-transparent leading-none mb-4 select-none">
            404
          </div>
          <h1 className="text-3xl font-bold text-white mb-4">Page Not Found</h1>
          <p className="text-white/50 max-w-md mx-auto mb-8">
            The page you're looking for doesn't exist or has been moved to another coordinate.
          </p>
          <Link href="/" className="h-12 px-8 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white font-medium transition-all">
            Return to Mission Control
          </Link>
        </div>
      </main>
      <MercuryFooter />
    </div>
  );
}

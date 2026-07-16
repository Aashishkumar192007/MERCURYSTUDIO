import React from "react";
import { Link } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import { LayoutDashboard, ShieldAlert, LogOut, Search, Clock, CheckCircle } from "lucide-react";

export function Sidebar({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { signOut } = useAuth();
  
  const isAdmin = user?.publicMetadata?.role === "admin";
  
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-white/5 bg-card flex flex-col sticky top-0 md:h-screen">
        <div className="h-20 flex items-center px-6 border-b border-white/5">
          <Link href="/" className="text-2xl font-display font-bold tracking-tighter flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-black">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5 transition-transform group-hover:scale-110">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span>Mercury</span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 py-8 flex flex-col gap-2">
          <div className="px-3 text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">Portal</div>
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all">
            <LayoutDashboard className="w-5 h-5" />
            My Orders
          </Link>
          <Link href="/track" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all">
            <Search className="w-5 h-5" />
            Track Status
          </Link>

          {isAdmin && (
            <>
              <div className="px-3 text-xs font-semibold text-white/30 uppercase tracking-wider mt-8 mb-2">Admin</div>
              <Link href="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10 transition-all">
                <ShieldAlert className="w-5 h-5" />
                Agency HQ
              </Link>
            </>
          )}
        </nav>
        
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-semibold uppercase text-white">
                {user?.firstName?.[0] || user?.emailAddresses[0]?.emailAddress?.[0] || "?"}
              </div>
              <div className="truncate">
                <div className="text-sm font-medium text-white truncate">{user?.fullName || "Client"}</div>
                <div className="text-xs text-white/50 truncate">{user?.emailAddresses[0]?.emailAddress}</div>
              </div>
            </div>
            <button onClick={() => signOut({ redirectUrl: "/" })} className="text-white/50 hover:text-red-400 transition-colors" title="Log out">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}

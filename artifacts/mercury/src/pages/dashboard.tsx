import React from "react";
import { Sidebar } from "@/components/sidebar";
import { useListOrders } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Clock, PlayCircle, CheckCircle2, Package, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { data: orders, isLoading } = useListOrders();

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-400/10 text-amber-400 border border-amber-400/20 text-xs font-medium"><Clock className="w-3.5 h-3.5" /> Pending</span>;
      case 'in_progress': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-400/10 text-blue-400 border border-blue-400/20 text-xs font-medium"><PlayCircle className="w-3.5 h-3.5" /> In Progress</span>;
      case 'completed': return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 text-xs font-medium"><CheckCircle2 className="w-3.5 h-3.5" /> Completed</span>;
      default: return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 text-white/50 border border-white/10 text-xs font-medium"><Package className="w-3.5 h-3.5" /> Unknown</span>;
    }
  };

  return (
    <Sidebar>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white mb-2">My Projects</h1>
          <p className="text-white/50">Manage and track your active builds.</p>
        </div>
        <a 
          href="https://docs.google.com/forms/d/e/1FAIpQLSdQuWpoS0-7IfK3IbZvbAF0ZG9I0hVT6sVawVrGOzBgmLdQfw/viewform?usp=publish-editor" 
          target="_blank" 
          rel="noreferrer"
          className="h-10 px-5 inline-flex items-center justify-center rounded-lg bg-white text-black hover:bg-gray-200 font-semibold transition-all shrink-0"
        >
          Submit New Brief
        </a>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[1,2,3].map(i => (
            <div key={i} className="bg-card border border-white/5 rounded-xl h-48" />
          ))}
        </div>
      ) : orders?.length === 0 ? (
        <div className="bg-card border border-white/5 rounded-2xl p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Package className="w-8 h-8 text-white/30" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">No Active Projects</h2>
          <p className="text-white/50 mb-8 max-w-sm">You haven't submitted any project briefs yet. Ready to start building?</p>
          <a 
            href="https://docs.google.com/forms/d/e/1FAIpQLSdQuWpoS0-7IfK3IbZvbAF0ZG9I0hVT6sVawVrGOzBgmLdQfw/viewform?usp=publish-editor" 
            target="_blank" 
            rel="noreferrer"
            className="h-12 px-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold transition-all shadow-[0_0_20px_rgba(0,240,255,0.2)]"
          >
            Start a Project
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {orders?.map(order => (
            <Link key={order.id} href={`/track?orderId=${order.orderId}`} className="group block bg-card border border-white/5 hover:border-cyan-500/30 rounded-2xl p-6 transition-all hover:bg-white/[0.02]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="text-sm font-mono text-cyan-400 mb-1">{order.orderId}</div>
                  <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors">{order.websiteType}</h3>
                </div>
                {getStatusBadge(order.status)}
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background rounded-lg p-3 border border-white/5">
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Timeline</div>
                  <div className="text-sm font-medium text-white/80">{order.timeline}</div>
                </div>
                <div className="bg-background rounded-lg p-3 border border-white/5">
                  <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Budget</div>
                  <div className="text-sm font-medium text-white/80">{order.budget}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-white/40 pt-4 border-t border-white/5">
                <span>Updated {format(new Date(order.updatedAt), 'MMM d, yyyy')}</span>
                <span className="flex items-center gap-1 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  View Details <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Sidebar>
  );
}

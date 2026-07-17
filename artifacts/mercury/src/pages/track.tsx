import React, { useState } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { MercuryFooter } from "@/components/mercury-footer";
import { useTrackOrder, getTrackOrderQueryKey } from "@workspace/api-client-react";
import { Search, ArrowRight, CheckCircle2, Clock, PlayCircle, AlertCircle, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [submittedId, setSubmittedId] = useState("");

  const { data: order, isLoading, isError, error } = useTrackOrder(
    { orderId: submittedId },
    { query: { queryKey: getTrackOrderQueryKey({ orderId: submittedId }), enabled: !!submittedId, retry: false } }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderId.trim()) {
      setSubmittedId(orderId.trim());
    }
  };

  const getStatusDetails = (status?: string) => {
    switch(status) {
      case 'pending': return { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', label: 'Pending Review', step: 1 };
      case 'in_progress': return { icon: PlayCircle, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', label: 'In Progress', step: 2 };
      case 'completed': return { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', label: 'Completed', step: 3 };
      default: return { icon: Package, color: 'text-white/50', bg: 'bg-white/5', border: 'border-white/10', label: 'Unknown', step: 0 };
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-20 container mx-auto px-6 max-w-4xl flex flex-col">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4 text-white">Track Your Project</h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Enter your Order ID (e.g. MRC-001) to check the live status of your build.
          </p>
        </div>

        <div className="bg-[#0f0f12] border border-white/5 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />
          
          <form onSubmit={handleSubmit} className="relative z-10 flex gap-4 max-w-xl mx-auto">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-white/30" />
              </div>
              <input 
                type="text" 
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="MRC-XXX"
                className="w-full bg-[#18181c] border border-white/10 rounded-xl h-14 pl-12 pr-4 text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all font-mono text-lg tracking-wider"
              />
            </div>
            <button 
              type="submit"
              disabled={!orderId.trim()}
              className="h-14 px-8 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none shrink-0"
            >
              Track
            </button>
          </form>
        </div>

        {/* Results */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-white/50">
            <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p>Locating project file...</p>
          </div>
        )}

        {isError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Order Not Found</h3>
            <p className="text-white/60">We couldn't find a project with the ID "{submittedId}". Please check your confirmation email and try again.</p>
          </div>
        )}

        {order && (
          <div className="bg-[#0f0f12] border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="border-b border-white/5 p-6 md:p-8 bg-gradient-to-b from-white/[0.02] to-transparent flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="text-sm font-mono text-cyan-400 mb-2">{order.orderId}</div>
                <h2 className="text-2xl font-display font-bold text-white mb-1">{order.websiteType} Build</h2>
                <div className="text-white/50">For {order.customerName}</div>
              </div>
              
              {(() => {
                const status = getStatusDetails(order.status);
                const Icon = status.icon;
                return (
                  <div className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-full border", status.bg, status.border, status.color)}>
                    <Icon className="w-5 h-5" />
                    <span className="font-medium pr-1">{status.label}</span>
                  </div>
                );
              })()}
            </div>

            {/* Timeline/Progress */}
            <div className="p-6 md:p-8 border-b border-white/5">
              <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-8">Project Timeline</h3>
              
              <div className="relative">
                <div className="absolute left-6 md:left-[50%] top-0 bottom-0 w-0.5 bg-white/5 md:-translate-x-1/2" />
                
                {[
                  { key: 'pending', title: 'Scope & Review', desc: 'Analyzing requirements and planning architecture', step: 1 },
                  { key: 'in_progress', title: 'Engineering', desc: 'Active development phase', step: 2 },
                  { key: 'completed', title: 'Deployment', desc: 'Launched and handed over', step: 3 }
                ].map((phase, idx) => {
                  const currentStep = getStatusDetails(order.status).step;
                  const isPast = currentStep > phase.step;
                  const isCurrent = currentStep === phase.step;
                  
                  return (
                    <div key={phase.key} className={cn(
                      "relative flex flex-col md:flex-row items-start md:items-center justify-between mb-8 last:mb-0 pl-16 md:pl-0",
                      (isPast || isCurrent) ? "opacity-100" : "opacity-30"
                    )}>
                      <div className="md:w-[45%] md:text-right text-left order-2 md:order-1 mt-1 md:mt-0">
                        <h4 className={cn("text-lg font-medium", isCurrent ? "text-cyan-400" : "text-white")}>{phase.title}</h4>
                        <p className="text-sm text-white/50">{phase.desc}</p>
                      </div>
                      
                      <div className={cn(
                        "absolute left-0 md:left-1/2 md:-translate-x-1/2 w-12 h-12 rounded-full border-4 border-[#0f0f12] flex items-center justify-center z-10 order-1 md:order-2",
                        isPast ? "bg-cyan-500 text-white" : isCurrent ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(0,100,255,0.5)]" : "bg-white/5 text-white/30"
                      )}>
                        {isPast ? <CheckCircle2 className="w-5 h-5" /> : <span className="font-mono text-sm">{phase.step}</span>}
                      </div>

                      <div className="hidden md:block w-[45%] order-3" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Details */}
            <div className="p-6 md:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white/[0.01]">
              <div>
                <div className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-1">Target Timeline</div>
                <div className="text-white">{order.timeline}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-1">Estimated Budget</div>
                <div className="text-white">{order.budget}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-1">Last Updated</div>
                <div className="text-white">{format(new Date(order.updatedAt), 'MMM d, yyyy h:mm a')}</div>
              </div>
              {order.adminNotes && (
                <div className="sm:col-span-2 mt-2 bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
                  <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> Message from Agency
                  </div>
                  <div className="text-blue-100 text-sm leading-relaxed">{order.adminNotes}</div>
                </div>
              )}
            </div>
          </div>
        )}

      </main>
      <MercuryFooter />
    </div>
  );
}

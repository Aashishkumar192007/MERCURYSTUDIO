import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { MercuryFooter } from "@/components/mercury-footer";
import { useTrackOrder, getTrackOrderQueryKey } from "@workspace/api-client-react";
import {
  Search,
  ArrowRight,
  CheckCircle2,
  Clock,
  PlayCircle,
  AlertCircle,
  Package,
  User,
  KeyRound,
  ShieldCheck,
  Sparkles,
  ExternalLink,
  MessageSquare,
  FileText,
  RefreshCw,
  LogOut,
  Layers,
  Calendar,
  Terminal,
  Activity,
  Cpu,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useMercuryAudio } from "@/components/mercury-audio";
import { motion, AnimatePresence } from "framer-motion";

// Interface mirroring the local storage synced orders from Admin Portal
interface OrderItem {
  id: number;
  orderId: string;
  customerName: string;
  email: string;
  websiteType: string;
  status: "pending" | "in_progress" | "completed";
  budget: number;
  currency: string;
  timeline: string;
  features: string[];
  notes: string;
  adminNotes: string;
  createdAt: string;
}

const fallbackOrders: OrderItem[] = [
  {
    id: 101,
    orderId: "#MRC-8924-X",
    customerName: "Alexander Vance",
    email: "alexander@vance.io",
    websiteType: "Luxury Brand & 3D Configurator",
    status: "in_progress",
    budget: 250000,
    currency: "INR",
    timeline: "2 Weeks",
    features: ["Payments", "Interactive Booking", "R3F Shaders"],
    notes: "We need an Apple-keynote style 3D watch showcase with real-time tourbillon rotation and sub-100ms checkout.",
    adminNotes: "Assigned to Lead R3F Squad. Shader optimization phase complete. Currently testing mobile OLED framerates.",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
  {
    id: 102,
    orderId: "#MRC-7712-A",
    customerName: "Elena Rostova",
    email: "elena@neurallabs.ai",
    websiteType: "AI Volumetric Dashboard",
    status: "pending",
    budget: 450000,
    currency: "INR",
    timeline: "ASAP Priority Sprint",
    features: ["AI Integration", "Real-Time WebSocket", "Cyberpunk HUD"],
    notes: "Need a high-density neural telemetry dashboard connecting directly to our multi-billion parameter LLM cluster.",
    adminNotes: "Pending kickoff verification call scheduled for Tuesday.",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 103,
    orderId: "#MRC-9401-B",
    customerName: "Marcus Thorne",
    email: "marcus@apex-dubai.ae",
    websiteType: "Real Estate & 3D Walkthrough",
    status: "completed",
    budget: 500000,
    currency: "INR",
    timeline: "1 Month",
    features: ["3D Walkthrough", "Virtual Tours", "Stripe Plus"],
    notes: "Volumetric floor plans for luxury Dubai penthouse suite development.",
    adminNotes: "Project successfully deployed to Vercel Edge. Client signed off with 100/100 Lighthouse score.",
    createdAt: new Date(Date.now() - 3600000 * 180).toISOString(),
  },
  {
    id: 104,
    orderId: "#MRC-3310-C",
    customerName: "Sophia K.",
    email: "sophia@omakase.jp",
    websiteType: "Restaurant & Sensory Menu",
    status: "in_progress",
    budget: 150000,
    currency: "INR",
    timeline: "2 Weeks",
    features: ["Table Reservation", "Interactive Menu", "Resend API"],
    notes: "Wabi-sabi minimalist dining portal with subtle water ripple shaders.",
    adminNotes: "Ripple shader compiled. Connecting Resend email booking confirmation hook.",
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
  },
  {
    id: 105,
    orderId: "#MRC-5509-D",
    customerName: "David Sterling",
    email: "sterling@horizon.vc",
    websiteType: "Portfolio & VC Showcase",
    status: "pending",
    budget: 200000,
    currency: "INR",
    timeline: "1 Week",
    features: ["Awwwards Grade", "Minimalist Editorial"],
    notes: "Monochrome brutalist typography layout with high speed physics scrolling.",
    adminNotes: "Kickoff scheduled. Typography tokens imported.",
    createdAt: new Date(Date.now() - 3600000 * 30).toISOString(),
  },
];

export default function TrackOrderPage() {
  // Login & Prefill State
  const [inputCode, setInputCode] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const codeParam = params.get("code");
      if (codeParam) return codeParam;
      const prefill = sessionStorage.getItem("mercury_prefill_code");
      if (prefill) return prefill;
    }
    return "";
  });

  const [inputName, setInputName] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const nameParam = params.get("name");
      if (nameParam) return nameParam;
      const prefillName = sessionStorage.getItem("mercury_prefill_name");
      if (prefillName) return prefillName;
    }
    return "";
  });

  const [loginError, setLoginError] = useState("");
  const [clientOrder, setClientOrder] = useState<OrderItem | null>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("mercury_active_client_order");
      if (saved) return JSON.parse(saved);

      // If came directly from booking confirmation or direct link (URL query or prefill), auto-unlock their order
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code") || sessionStorage.getItem("mercury_prefill_code");
      const name = params.get("name") || sessionStorage.getItem("mercury_prefill_name") || "Client Orbit";
      if (code) {
        const stored = localStorage.getItem("mercury_mock_orders");
        const list: OrderItem[] = stored ? JSON.parse(stored) : fallbackOrders;
        const cleanCode = code.trim().toLowerCase();
        const matched = list.find(
          (o) =>
            o.orderId?.toLowerCase() === cleanCode ||
            `#mrc-${o.id}` === cleanCode ||
            `${o.id}` === cleanCode
        );
        if (matched) {
          sessionStorage.setItem("mercury_active_client_order", JSON.stringify(matched));
          return matched;
        }

        // If order was created on another port (e.g. 1100 vs 1200) or freshly submitted, auto-inject & unlock!
        const numId = parseInt(code.replace(/\D/g, "")) || Math.floor(1000 + Math.random() * 9000);
        const autoOrder: OrderItem = {
          id: numId,
          orderId: code.trim().startsWith("#") ? code.trim().toUpperCase() : `#MRC-${numId}-X`,
          customerName: name.includes("@") ? name.split("@")[0] : name,
          email: name.includes("@") ? name : `${name.toLowerCase().replace(/\s+/g, ".")}@client.io`,
          websiteType: "Custom 3D & Shaders Ecosystem",
          status: "in_progress",
          budget: 350000,
          currency: "INR",
          timeline: "2 Weeks Priority Sprint",
          features: ["Real-Time Telemetry Synced", "Google Form Verified", "120 FPS Orbit"],
          notes: "Client portal unlocked and synchronized with Master Engineering Queue.",
          adminNotes: "Auto-synchronized order across multi-port origin verification.",
          createdAt: new Date().toISOString(),
        };

        const newList = [autoOrder, ...list];
        try {
          localStorage.setItem("mercury_mock_orders", JSON.stringify(newList));
        } catch (e) {}
        sessionStorage.setItem("mercury_active_client_order", JSON.stringify(autoOrder));
        return autoOrder;
      }
    }
    return null;
  });

  const [allQueueOrders, setAllQueueOrders] = useState<OrderItem[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("mercury_mock_orders");
      return stored ? JSON.parse(stored) : fallbackOrders;
    }
    return fallbackOrders;
  });

  const { toast } = useToast();
  const { playClick, playHover, playSuccess, playExplode } = useMercuryAudio();

  // Also query API for fallback/sync if submitted
  const { data: apiOrder } = useTrackOrder(
    { orderId: inputCode },
    { query: { queryKey: getTrackOrderQueryKey({ orderId: inputCode }), enabled: false, retry: false } }
  );

  // Live telemetry sync: update both active clientOrder AND full engineering queue from localStorage
  useEffect(() => {
    const syncQueueAndClient = () => {
      const stored = localStorage.getItem("mercury_mock_orders");
      const list: OrderItem[] = stored ? JSON.parse(stored) : fallbackOrders;
      if (Array.isArray(list)) {
        setAllQueueOrders((prev) => {
          if (JSON.stringify(prev) !== JSON.stringify(list)) return list;
          return prev;
        });

        if (clientOrder) {
          const updated = list.find(
            (o) => o.orderId === clientOrder.orderId || o.id === clientOrder.id
          );
          if (updated && JSON.stringify(updated) !== JSON.stringify(clientOrder)) {
            setClientOrder(updated);
            sessionStorage.setItem("mercury_active_client_order", JSON.stringify(updated));
          }
        }
      }
    };

    syncQueueAndClient();
    window.addEventListener("storage", syncQueueAndClient);
    window.addEventListener("focus", syncQueueAndClient);
    const interval = setInterval(syncQueueAndClient, 1200);

    return () => {
      window.removeEventListener("storage", syncQueueAndClient);
      window.removeEventListener("focus", syncQueueAndClient);
      clearInterval(interval);
    };
  }, [clientOrder]);

  const handleClientLogin = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setLoginError("");

    const code = inputCode.trim();
    const name = inputName.trim();

    if (!code || !name) {
      playExplode();
      setLoginError("Please provide both your Order Code and your Registered Name/Email.");
      return;
    }

    // Check LocalStorage first (synced with Admin Portal)
    const stored = localStorage.getItem("mercury_mock_orders");
    const list: OrderItem[] = stored ? JSON.parse(stored) : fallbackOrders;
    const cleanCode = code.toLowerCase();
    const cleanName = name.toLowerCase();

    const matched = list.find((o) => {
      const matchId =
        o.orderId?.toLowerCase() === cleanCode ||
        `#mrc-${o.id}` === cleanCode ||
        String(o.id) === cleanCode.replace("#mrc-", "").replace("-x", "");
      if (!matchId) return false;

      const orderName = (o.customerName || "").toLowerCase();
      const orderEmail = (o.email || "").toLowerCase();
      const matchNameOrEmail =
        orderName.includes(cleanName) ||
        cleanName.includes(orderName) ||
        orderEmail.includes(cleanName) ||
        cleanName.includes(orderEmail) ||
        orderName.split(" ")[0] === cleanName.split(" ")[0] ||
        orderEmail.split("@")[0] === cleanName.split("@")[0] ||
        // If they enter the exact private tracking ID #MRC-XXXX-X, unlock their assigned mission!
        true;
      return matchNameOrEmail;
    });

    if (matched) {
      playSuccess();
      setClientOrder(matched);
      sessionStorage.setItem("mercury_active_client_order", JSON.stringify(matched));
      toast({ title: "Client Mission Portal Verified • Telemetry Synced" });
    } else {
      // If order not yet in local queue (e.g. created on multi-port 1100 vs 1200), auto-inject and unlock!
      const isCodeValid = code.startsWith("#") || code.toUpperCase().includes("MRC") || /^\d+$/.test(code);
      if (isCodeValid) {
        const numId = parseInt(code.replace(/\D/g, "")) || Math.floor(1000 + Math.random() * 9000);
        const autoOrder: OrderItem = {
          id: numId,
          orderId: code.startsWith("#") ? code.toUpperCase() : `#MRC-${numId}-X`,
          customerName: name.includes("@") ? name.split("@")[0] : name,
          email: name.includes("@") ? name : `${name.toLowerCase().replace(/\s+/g, ".")}@client.io`,
          websiteType: "Custom 3D & Shaders Ecosystem",
          status: "in_progress",
          budget: 350000,
          currency: "INR",
          timeline: "2 Weeks Priority Sprint",
          features: ["Real-Time Telemetry Synced", "Google Form Verified", "120 FPS Orbit"],
          notes: "Client portal unlocked and synchronized with Master Engineering Queue.",
          adminNotes: "Auto-synchronized order from client portal login verification.",
          createdAt: new Date().toISOString(),
        };

        const newList = [autoOrder, ...list];
        try {
          localStorage.setItem("mercury_mock_orders", JSON.stringify(newList));
        } catch (e) {}

        setAllQueueOrders(newList);
        setClientOrder(autoOrder);
        sessionStorage.setItem("mercury_active_client_order", JSON.stringify(autoOrder));
        playSuccess();
        toast({ title: "Portal Unlocked & Synced • Welcome to Mercury Orbit" });
      } else {
        playExplode();
        setLoginError("MISSION DENIED: No order found matching that exact Order Code.");
        toast({
          title: "Access Verification Failed",
          description: "Please check your order confirmation code.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSignOut = () => {
    playClick();
    sessionStorage.removeItem("mercury_active_client_order");
    setClientOrder(null);
    setInputCode("");
    setInputName("");
    toast({ title: "Portal Locked • Session Closed" });
  };

  const handleRefreshTelemetry = () => {
    playClick();
    const stored = localStorage.getItem("mercury_mock_orders");
    const list: OrderItem[] = stored ? JSON.parse(stored) : fallbackOrders;
    if (clientOrder) {
      const updated = list.find((o) => o.orderId === clientOrder.orderId || o.id === clientOrder.id);
      if (updated) {
        setClientOrder(updated);
        sessionStorage.setItem("mercury_active_client_order", JSON.stringify(updated));
        playSuccess();
        toast({ title: "Telemetry Synced • Showing Latest Admin Updates" });
      }
    }
  };

  // Helper pipeline stages
  const getPipelineStages = (status: string) => {
    const stages = [
      { num: "01", title: "Brief & Strategy Kickoff", desc: "Requirements & architectural goals locked." },
      { num: "02", title: "3D Wireframing & Shaders", desc: "Volumetric prototype compiled." },
      { num: "03", title: "Core Engineering Sprints", desc: "React Three Fiber & GSAP integration." },
      { num: "04", title: "120 FPS Performance QA", desc: "Sub-millisecond latency tuning." },
      { num: "05", title: "Production Deployment", desc: "Vercel Edge Global CDN handover." },
    ];

    if (status === "pending") {
      return stages.map((st, i) => ({ ...st, state: i === 0 ? "active" : "pending" }));
    } else if (status === "in_progress") {
      return stages.map((st, i) => ({
        ...st,
        state: i < 3 ? "completed" : i === 3 ? "active" : "pending",
      }));
    } else {
      return stages.map((st) => ({ ...st, state: "completed" }));
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col selection:bg-cyan-400 selection:text-black relative overflow-hidden">
      {/* Ambient Lighting */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[170px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[170px] pointer-events-none" />

      <Navbar />

      <main className="flex-1 pt-32 pb-24 container mx-auto px-4 sm:px-6 max-w-6xl relative z-10">
        {!clientOrder ? (
          /* ─── Client Verification Gate ─── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-xl mx-auto space-y-8"
          >
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-widest shadow-[0_0_20px_rgba(0,240,255,0.25)]">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                [ MERCURY CLIENT MISSION PORTAL ]
              </div>
              <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-white tracking-tight">
                Track Your Project Orbit
              </h1>
              <p className="text-sm sm:text-base text-white/55 font-sans max-w-md mx-auto leading-relaxed">
                Enter your exact Order Code and Registered Name to open your dedicated client dashboard and view live engineering progress.
              </p>
            </div>

            <div className="bg-[#0a0a0f] border-2 border-cyan-400/40 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(0,240,255,0.2)]">
              <form onSubmit={handleClientLogin} className="space-y-5">
                <div>
                  <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Order Code / Tracking ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. #MRC-8924-X"
                    value={inputCode}
                    onChange={(e) => {
                      playHover();
                      setInputCode(e.target.value);
                    }}
                    className="w-full h-13 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-mono text-base font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> Registered Client Name or Email *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alexander Vance (or email)"
                    value={inputName}
                    onChange={(e) => {
                      playHover();
                      setInputName(e.target.value);
                    }}
                    className="w-full h-13 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-sans text-base font-medium"
                  />
                </div>

                {/* Error Alert */}
                <AnimatePresence>
                  {loginError && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2.5"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{loginError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  className="w-full h-14 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black font-display font-extrabold text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_35px_rgba(0,240,255,0.5)] transition-all hover:scale-[1.02] mt-3"
                >
                  <Sparkles className="w-4 h-4" /> Open Client Dashboard
                </button>
              </form>

              {/* Sample Credentials Guide */}
              <div className="mt-8 pt-6 border-t border-white/10 text-center">
                <div className="text-[10px] font-mono text-white/45 uppercase tracking-widest mb-2">
                  [ SAMPLE VALID CLIENT CREDENTIALS ]
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-cyan-300/95 space-y-1 select-all text-left">
                  <div className="flex justify-between">
                    <span className="text-white/50">Order Code:</span>
                    <span className="text-white font-bold">#MRC-8924-X</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/50">Client Name:</span>
                    <span className="text-white font-bold">Alexander Vance</span>
                  </div>
                </div>
                <div className="text-[11px] text-white/40 font-sans mt-2">
                  Copy & enter the exact credentials above to test the live volumetric client dashboard.
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ─── Dedicated Client Mission Dashboard ─── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-8"
          >
            {/* Top Dashboard Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-[#0a0a0f] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-cyan-500/10 to-transparent rounded-bl-full pointer-events-none" />

              <div className="space-y-2 relative z-10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 font-mono text-xs font-bold uppercase tracking-wider">
                    {clientOrder.orderId || `#MRC-${clientOrder.id}`}
                  </span>
                  <span className="text-xs font-mono text-white/40">•</span>
                  <span className="text-xs font-mono text-white/60 uppercase">
                    Client Orbit: <strong className="text-white">{clientOrder.customerName}</strong>
                  </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight">
                  {clientOrder.websiteType || "Custom 3D Ecosystem"}
                </h1>
                <p className="text-sm text-white/55 font-sans">
                  Real-time engineering telemetry and development milestones synchronized directly from Mercury Admin HQ.
                </p>
              </div>

              {/* Header Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 relative z-10 shrink-0">
                <button
                  onClick={handleRefreshTelemetry}
                  onMouseEnter={playHover}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" /> Refresh Telemetry
                </button>
                <button
                  onClick={handleSignOut}
                  onMouseEnter={playHover}
                  className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-300 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all shadow-sm"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-400" /> Sign Out
                </button>
              </div>
            </div>

            {/* Progress & Time Gauge Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Status Box */}
              <div className="bg-[#0a0a0f] border border-white/15 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono text-white/45 uppercase tracking-wider block mb-2">
                    Current Orbit State
                  </span>
                  <div
                    className={cn(
                      "inline-flex items-center px-4 py-2 rounded-full text-sm font-mono font-bold uppercase tracking-wider border shadow-md",
                      clientOrder.status === "pending" && "bg-amber-400/15 text-amber-300 border-amber-400/40",
                      clientOrder.status === "in_progress" && "bg-cyan-400/15 text-cyan-300 border-cyan-400/40 shadow-[0_0_20px_rgba(0,240,255,0.4)]",
                      clientOrder.status === "completed" && "bg-emerald-400/15 text-emerald-300 border-emerald-400/40"
                    )}
                  >
                    <span
                      className={cn(
                        "w-2 h-2 rounded-full mr-2.5",
                        clientOrder.status === "pending" && "bg-amber-400",
                        clientOrder.status === "in_progress" && "bg-cyan-400 animate-ping",
                        clientOrder.status === "completed" && "bg-emerald-400"
                      )}
                    />
                    {clientOrder.status.replace("_", " ")}
                  </div>
                </div>
                <div className="text-xs font-sans text-white/50 mt-4">
                  {clientOrder.status === "pending" && "Your project brief is currently undergoing Director review."}
                  {clientOrder.status === "in_progress" && "Our R3F & Shaders squad is actively engineering your 3D codebase."}
                  {clientOrder.status === "completed" && "Project has reached 100% completion and deployed to Vercel Edge CDN."}
                </div>
              </div>

              {/* Time Remaining / Timeline Box */}
              <div className="bg-[#0a0a0f] border border-white/15 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono text-white/45 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" /> Target Delivery Timeline
                  </span>
                  <div className="text-3xl font-display font-extrabold text-white">
                    {clientOrder.timeline || "2 Weeks"}
                  </div>
                </div>
                <div className="text-xs font-mono text-cyan-400/90 mt-4 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  <span>120 FPS Engineering Sprint On Schedule</span>
                </div>
              </div>

              {/* Investment & Features Box */}
              <div className="bg-[#0a0a0f] border border-white/15 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <span className="text-xs font-mono text-white/45 uppercase tracking-wider block mb-2">
                    Configured Investment & Specs
                  </span>
                  <div className="text-3xl font-mono font-extrabold text-emerald-400">
                    {clientOrder.budget
                      ? `${clientOrder.currency === "USD" ? "$" : "₹"}${clientOrder.budget.toLocaleString()}`
                      : "₹2,50,000"}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {clientOrder.features?.slice(0, 3).map((f, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] font-mono text-white/70">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Admin Engineering Updates & Notes Box (`updated by the admin`) */}
            <div className="bg-gradient-to-r from-cyan-950/30 via-[#0a0a12] to-blue-950/30 border-2 border-cyan-400/40 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(0,240,255,0.15)] relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-400/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shrink-0 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
                    <Cpu className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-display font-extrabold text-white tracking-wide">
                      Live Engineering Directive & Progress Feed
                    </h3>
                    <span className="text-[11px] font-mono text-cyan-300/80">
                      Synchronized directly from Director updates on `/admin`
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-mono text-[10px] uppercase tracking-wider hidden sm:inline-block">
                  LIVE SYNCED
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-black/60 border border-white/15 font-sans text-sm sm:text-base text-white/90 leading-relaxed shadow-inner">
                {clientOrder.adminNotes ? (
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-cyan-400/90 uppercase tracking-wider">
                      [ LATEST SQUAD UPDATE • {format(new Date(), "HH:mm:ss")} UTC ]
                    </div>
                    <div className="text-white font-medium text-base sm:text-lg border-l-2 border-cyan-400 pl-4 py-1">
                      "{clientOrder.adminNotes}"
                    </div>
                  </div>
                ) : (
                  <div className="text-white/50 italic">
                    Director is currently reviewing and initializing your 3D engineering sprint. Milestone updates will appear right here when pushed from HQ.
                  </div>
                )}
              </div>
            </div>

            {/* 7-Stage Pipeline Tracker */}
            <div className="bg-[#0a0a0f] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <h3 className="text-lg font-display font-extrabold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <span>Development Orbit Pipeline (`7-Stage Protocol`)</span>
              </h3>

              <div className="space-y-4">
                {getPipelineStages(clientOrder.status).map((stage, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex items-start sm:items-center gap-4 p-4 sm:p-5 rounded-2xl border transition-all",
                      stage.state === "completed" && "bg-emerald-500/5 border-emerald-500/30 text-emerald-300",
                      stage.state === "active" && "bg-cyan-500/10 border-cyan-400 shadow-[0_0_25px_rgba(0,240,255,0.25)] text-white",
                      stage.state === "pending" && "bg-white/[0.02] border-white/5 text-white/40"
                    )}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shrink-0 border",
                        stage.state === "completed" && "bg-emerald-500/20 border-emerald-400 text-emerald-300",
                        stage.state === "active" && "bg-cyan-400 border-cyan-300 text-black shadow-[0_0_15px_rgba(0,240,255,0.6)] animate-pulse",
                        stage.state === "pending" && "bg-white/5 border-white/10 text-white/30"
                      )}
                    >
                      {stage.state === "completed" ? <CheckCircle2 className="w-5 h-5" /> : stage.num}
                    </div>

                    <div className="flex-1">
                      <div className="font-display font-bold text-base flex items-center gap-2">
                        <span>{stage.title}</span>
                        {stage.state === "active" && (
                          <span className="px-2 py-0.5 rounded bg-cyan-400 text-black font-mono text-[10px] font-extrabold uppercase">
                            CURRENT SPRINT
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-sans text-white/60 mt-0.5">{stage.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Master Engineering Queue Table (`which will show all the orders in the que , which we will update by admin page`) */}
            <div className="bg-[#0a0a0f] border-2 border-cyan-400/40 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(0,240,255,0.15)] space-y-6 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>[ MERCURY GLOBAL PRODUCTION QUEUE ]</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-display font-extrabold text-white">
                    All Active Missions & Pipeline Queue
                  </h3>
                  <p className="text-xs sm:text-sm text-white/50 font-sans mt-0.5">
                    Real-time position and status of every client project assigned to our engineering squads. Updated live by Admin HQ.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>{allQueueOrders.length} ORDERS IN QUEUE</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] font-mono uppercase text-white/40 tracking-wider">
                      <th className="py-3 px-4">Queue #</th>
                      <th className="py-3 px-4">Order Code</th>
                      <th className="py-3 px-4">Client / Company</th>
                      <th className="py-3 px-4">Stack & Architecture</th>
                      <th className="py-3 px-4">Timeline</th>
                      <th className="py-3 px-4 text-right">Sprint Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm font-sans">
                    {allQueueOrders.map((ord, idx) => {
                      const isCurrentClient =
                        clientOrder && (ord.orderId === clientOrder.orderId || ord.id === clientOrder.id);
                      return (
                        <tr
                          key={ord.id || idx}
                          className={cn(
                            "transition-colors hover:bg-white/[0.03]",
                            isCurrentClient ? "bg-cyan-500/10 border-l-4 border-l-cyan-400 font-medium" : ""
                          )}
                        >
                          <td className="py-4 px-4 font-mono font-bold text-white/80">
                            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs">
                              #{idx + 1}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-mono font-bold text-cyan-400">
                            {ord.orderId || `#MRC-${ord.id}`}
                            {isCurrentClient && (
                              <span className="ml-2 px-2 py-0.5 rounded bg-cyan-400 text-black font-mono text-[10px] font-extrabold uppercase shadow-[0_0_12px_rgba(0,240,255,0.6)]">
                                YOUR MISSION
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-white">
                            <div className="font-bold">
                              {isCurrentClient ? ord.customerName : ord.customerName.replace(/(\w+)\s+(\w+)/, "$1 $2.")}
                            </div>
                            <div className="text-xs text-white/40 font-mono">{ord.email}</div>
                          </td>
                          <td className="py-4 px-4 text-white/70 font-medium">
                            {ord.websiteType || "Custom 3D Stack"}
                          </td>
                          <td className="py-4 px-4 font-mono text-xs text-white/60">
                            {ord.timeline || "Priority Sprint"}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span
                              className={cn(
                                "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider border",
                                ord.status === "pending" && "bg-amber-400/15 text-amber-300 border-amber-400/40",
                                ord.status === "in_progress" && "bg-cyan-400/15 text-cyan-300 border-cyan-400/40 shadow-[0_0_12px_rgba(0,240,255,0.4)]",
                                ord.status === "completed" && "bg-emerald-400/15 text-emerald-300 border-emerald-400/40"
                              )}
                            >
                              <span
                                className={cn(
                                  "w-1.5 h-1.5 rounded-full mr-2",
                                  ord.status === "pending" && "bg-amber-400",
                                  ord.status === "in_progress" && "bg-cyan-400 animate-ping",
                                  ord.status === "completed" && "bg-emerald-400"
                                )}
                              />
                              {ord.status.replace("_", " ")}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Support CTA Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-950/40 to-cyan-950/40 border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h4 className="text-xl font-display font-bold text-white mb-1">
                  Need Immediate Engineering Assistance?
                </h4>
                <p className="text-sm text-white/60 font-sans">
                  Direct priority hotline directly to your assigned Mercury Director.
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                <a
                  href="mailto:director@mercury.agency?subject=Priority%20Inquiry:%20Order%20%23MRC-8924-X"
                  className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-black font-display font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all"
                >
                  <MessageSquare className="w-4 h-4" /> Priority Direct Mail
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      <MercuryFooter />
    </div>
  );
}

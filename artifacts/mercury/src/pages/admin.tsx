import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/sidebar";
import {
  useAdminListOrders,
  useGetAdminStats,
  useUpdateOrderStatus,
  getAdminListOrdersQueryKey,
  getGetAdminStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { format } from "date-fns";
import {
  MoreHorizontal,
  Search,
  Filter,
  ShieldAlert,
  CheckCircle2,
  Clock,
  PlayCircle,
  KeyRound,
  FileText,
  DollarSign,
  User,
  Calendar,
  Sparkles,
  ExternalLink,
  ChevronRight,
  X,
  AlertTriangle,
  RefreshCw,
  Lock,
  Unlock,
  Terminal,
  LogOut,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useMercuryAudio } from "@/components/mercury-audio";
import { motion, AnimatePresence } from "framer-motion";

// ─── Local Sandbox Mock Orders for Local Dev & Demo ──────────────────────────
export interface OrderItem {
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

const initialMockOrders: OrderItem[] = [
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
    notes: "Ultra-clean venture capital portfolio with smooth Lenis scroll and kinetic typography.",
    adminNotes: "Awaiting initial brand assets and color palette approval from founder.",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

// Master ID / Pass Credentials
const ADMIN_CREDENTIALS = {
  ID: "mercury-admin",
  PASS: "mercury2026",
};

export default function AdminPage() {
  const { user } = useUser();
  const [isIdPassAuthenticated, setIsIdPassAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem("mercury_idpass_auth") === "true";
  });
  const [adminIdInput, setAdminIdInput] = useState("");
  const [adminPassInput, setAdminPassInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  const isAdmin = user?.publicMetadata?.role === "admin" || isIdPassAuthenticated;

  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [mockOrdersList, setMockOrdersList] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem("mercury_mock_orders");
    return saved ? JSON.parse(saved) : initialMockOrders;
  });

  // Quick Order Import / Injection State (useful across multi-origin ports or manual testing)
  const [showImportModal, setShowImportModal] = useState(false);
  const [importIdInput, setImportIdInput] = useState("");
  const [importNameInput, setImportNameInput] = useState("");

  // Full Client ID Pass Creation State (From Google Form review)
  const [showAddOrderModal, setShowAddOrderModal] = useState(false);
  const [formOrderId, setFormOrderId] = useState(() => `#MRC-${Math.floor(1000 + Math.random() * 9000)}-X`);
  const [formCustomerName, setFormCustomerName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formWebsiteType, setFormWebsiteType] = useState("Luxury Brand & 3D Configurator");
  const [formStatus, setFormStatus] = useState<"pending" | "in_progress" | "completed">("pending");
  const [formBudget, setFormBudget] = useState("350000");
  const [formTimeline, setFormTimeline] = useState("2 Weeks Priority Sprint");
  const [formNotes, setFormNotes] = useState("");
  const [formAdminNotes, setFormAdminNotes] = useState("Client ID Pass assigned after verifying Google Form submission.");

  const handleInjectOrder = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    const id = importIdInput.trim() || `#MRC-${Math.floor(1000 + Math.random() * 9000)}-X`;
    const name = importNameInput.trim() || "Client Orbit";
    const numId = Math.floor(1000 + Math.random() * 9000);

    const newOrder: OrderItem = {
      id: numId,
      orderId: id.startsWith("#") ? id : `#${id}`,
      customerName: name,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@client.io`,
      websiteType: "Custom 3D & Shaders Ecosystem",
      status: "pending",
      budget: 350000,
      currency: "INR",
      timeline: "Priority Sprint",
      features: ["R3F Shaders", "Interactive Configurator", "Global CDN"],
      notes: "Manually injected / imported order from multi-origin telemetry verification.",
      adminNotes: "Order successfully imported and synchronized to local Command HQ.",
      createdAt: new Date().toISOString(),
    };

    setMockOrdersList((prev) => {
      const updated = [newOrder, ...prev.filter((o) => o.orderId !== newOrder.orderId)];
      try {
        localStorage.setItem("mercury_mock_orders", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });

    setImportIdInput("");
    setImportNameInput("");
    setShowImportModal(false);
    playSuccess();
    toast({ title: `Order ${newOrder.orderId} injected into Telemetry HQ` });
  };

  const handleCreateIdPassOrder = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (!formCustomerName.trim()) return;

    const numId = Math.floor(1000 + Math.random() * 9000);
    const orderCode = formOrderId.trim().startsWith("#") ? formOrderId.trim() : `#${formOrderId.trim()}`;

    const newOrder: OrderItem = {
      id: numId,
      orderId: orderCode,
      customerName: formCustomerName.trim(),
      email: formEmail.trim() || `${formCustomerName.trim().toLowerCase().replace(/\s+/g, ".")}@client.io`,
      websiteType: formWebsiteType.trim() || "Custom Three.js Ecosystem",
      status: formStatus,
      budget: Number(formBudget) || 350000,
      currency: "INR",
      timeline: formTimeline.trim() || "Priority Sprint",
      features: ["Client ID Pass Assigned", "Google Form Verified", "120 FPS Orbit"],
      notes: formNotes.trim() || "Client project brief submitted via Google Form.",
      adminNotes: formAdminNotes.trim() || "ID Pass clearance issued. Synchronized across global queue.",
      createdAt: new Date().toISOString(),
    };

    setMockOrdersList((prev) => {
      const updated = [newOrder, ...prev.filter((o) => o.orderId !== newOrder.orderId && o.id !== newOrder.id)];
      try {
        localStorage.setItem("mercury_mock_orders", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });

    setShowAddOrderModal(false);
    setFormCustomerName("");
    setFormEmail("");
    setFormNotes("");
    setFormOrderId(`#MRC-${Math.floor(1000 + Math.random() * 9000)}-X`);
    playExplode();
    toast({
      title: `ID Pass Created: ${orderCode}`,
      description: `Client ${newOrder.customerName} can now log into /client-login with this ID Code!`,
    });
  };

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { playClick, playHover, playSuccess, playExplode } = useMercuryAudio();

  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey(), enabled: isAdmin && !isIdPassAuthenticated },
  });

  const { data: apiOrders, isLoading: ordersLoading } = useAdminListOrders(
    // @ts-ignore
    { status: filterStatus as any },
    { query: { queryKey: getAdminListOrdersQueryKey({ status: filterStatus as any }), enabled: isAdmin && !isIdPassAuthenticated } }
  );

  const updateStatusMutation = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        playSuccess();
        queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        toast({ title: "Status updated successfully via API" });
      },
      onError: () => {
        toast({ title: "Failed to update API status", variant: "destructive" });
      },
    },
  });

  // Continuously sync mockOrdersList from localStorage so new submissions appear instantly
  useEffect(() => {
    const syncFromStorage = () => {
      const saved = localStorage.getItem("mercury_mock_orders");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setMockOrdersList((prev) => {
              if (JSON.stringify(prev) !== JSON.stringify(parsed)) {
                return parsed;
              }
              return prev;
            });
          }
        } catch (e) {}
      }
    };

    syncFromStorage();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("focus", syncFromStorage);
    const interval = setInterval(syncFromStorage, 1500);

    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("focus", syncFromStorage);
      clearInterval(interval);
    };
  }, []);

  const handleIdPassLogin = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setLoginError("");

    if (
      adminIdInput.trim() === ADMIN_CREDENTIALS.ID &&
      adminPassInput.trim() === ADMIN_CREDENTIALS.PASS
    ) {
      playSuccess();
      sessionStorage.setItem("mercury_idpass_auth", "true");
      setIsIdPassAuthenticated(true);
      toast({ title: "Terminal Clearance Verified • Welcome Director" });
    } else {
      playExplode();
      setLoginError("ACCESS DENIED: Invalid Clearance ID or Passcode.");
      toast({ title: "Authentication Failed", description: "Invalid credentials submitted.", variant: "destructive" });
    }
  };

  const handleSignOutIdPass = () => {
    playClick();
    sessionStorage.removeItem("mercury_idpass_auth");
    setIsIdPassAuthenticated(false);
    toast({ title: "Terminal Locked • Session Terminated" });
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-cyan-400 selection:text-black">
        {/* Background Ambient Lighting */}
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-cyan-500/12 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-blue-600/12 rounded-full blur-[160px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 w-full max-w-md p-8 sm:p-10 bg-[#0a0a0f] border-2 border-cyan-400/50 rounded-3xl shadow-[0_0_80px_rgba(0,240,255,0.25)] flex flex-col justify-between"
        >
          {/* Top Holographic Header */}
          <div className="text-center space-y-4 mb-8">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center mx-auto text-cyan-300 shadow-[0_0_30px_rgba(0,240,255,0.4)]">
              <Lock className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[10px] font-mono uppercase tracking-widest mb-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                [ RESTRICTED LEVEL-5 TERMINAL ]
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
                Agency HQ Authentication
              </h1>
              <p className="text-xs text-white/55 font-sans mt-1">
                Enter authorized Administrator ID & Passcode to access live order telemetry and engineering directives.
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleIdPassLogin} className="space-y-4">
            <div>
              <label className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Clearance ID *
              </label>
              <input
                type="text"
                required
                placeholder="Enter Admin ID (e.g. mercury-admin)"
                value={adminIdInput}
                onChange={(e) => {
                  playHover();
                  setAdminIdInput(e.target.value);
                }}
                className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-mono text-sm"
              />
            </div>

            <div>
              <label className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider block mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5"><KeyRound className="w-3.5 h-3.5" /> Master Passcode *</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter Passcode (e.g. mercury2026)"
                  value={adminPassInput}
                  onChange={(e) => {
                    playHover();
                    setAdminPassInput(e.target.value);
                  }}
                  className="w-full h-12 pl-4 pr-12 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowPassword(!showPassword);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-white/40 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error Alert Box */}
            <AnimatePresence>
              {loginError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2.5"
                >
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{loginError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="w-full h-13 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black font-display font-extrabold text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all hover:scale-[1.02] mt-2"
            >
              <Unlock className="w-4 h-4" /> Unlock Command HQ
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Combine local mock orders (`mercury_mock_orders`) with API orders so submitted orders always show first
  const activeOrders = React.useMemo(() => {
    const local = Array.isArray(mockOrdersList) ? mockOrdersList : [];
    if (!apiOrders || !Array.isArray(apiOrders) || apiOrders.length === 0) {
      return local;
    }
    const localIds = new Set(local.map((o: any) => o.orderId || String(o.id)));
    const uniqueApi = (apiOrders as any[]).filter((o: any) => !localIds.has(o.orderId || String(o.id)));
    return [...local, ...uniqueApi];
  }, [mockOrdersList, apiOrders]);

  const filteredOrders = activeOrders.filter((ord) => {
    const matchesStatus = !filterStatus || ord.status === filterStatus;
    const matchesSearch =
      !searchQuery ||
      ord.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ord.websiteType?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalCount = activeOrders.length;
  const pendingCount = activeOrders.filter((o) => o.status === "pending").length;
  const inProgressCount = activeOrders.filter((o) => o.status === "in_progress").length;
  const completedCount = activeOrders.filter((o) => o.status === "completed").length;

  const handleStatusChange = (idOrOrderId: number | string, newStatus: "pending" | "in_progress" | "completed") => {
    playClick();
    setMockOrdersList((prev) => {
      const updated = prev.map((item) => (item.id === idOrOrderId || item.orderId === idOrOrderId ? { ...item, status: newStatus } : item));
      try {
        localStorage.setItem("mercury_mock_orders", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    if (selectedOrder && (selectedOrder.id === idOrOrderId || selectedOrder.orderId === idOrOrderId)) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
    if (!isIdPassAuthenticated && apiOrders && apiOrders.length > 0) {
      updateStatusMutation.mutate({ id: Number(idOrOrderId), data: { status: newStatus } });
    }
    playSuccess();
    toast({ title: `Order status updated to ${newStatus.toUpperCase()}` });
  };

  const handleSaveAdminNotes = (idOrOrderId: number | string, notesText: string) => {
    playClick();
    setMockOrdersList((prev) => {
      const updated = prev.map((item) => (item.id === idOrOrderId || item.orderId === idOrOrderId ? { ...item, adminNotes: notesText } : item));
      try {
        localStorage.setItem("mercury_mock_orders", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    if (selectedOrder && (selectedOrder.id === idOrOrderId || selectedOrder.orderId === idOrOrderId)) {
      setSelectedOrder((prev) => (prev ? { ...prev, adminNotes: notesText } : null));
    }
    toast({ title: "Internal engineering notes saved" });
  };

  return (
    <Sidebar>
      <div className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono uppercase tracking-widest mb-2 shadow-[0_0_15px_rgba(0,240,255,0.3)]">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            [ MERCURY HQ COMMAND TERMINAL • ONLY ADMIN ]
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white tracking-tight">
            Order Orbit & Engineering HQ
          </h1>
          <p className="text-sm text-white/55 font-sans mt-1">
            Monitor real-time project inquiries, assign engineering sprints, and push live order status telemetry to clients.
          </p>
        </div>

        {/* Security & Telemetry Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              playClick();
              setShowAddOrderModal(true);
            }}
            onMouseEnter={playHover}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-black text-xs font-display font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all shadow-[0_0_25px_rgba(0,240,255,0.6)] hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>+ Create Client ID Pass (From Google Form)</span>
          </button>
          <button
            onClick={() => {
              playClick();
              setShowImportModal(true);
            }}
            onMouseEnter={playHover}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-all"
          >
            <span>+ Quick Inject</span>
          </button>
          {isIdPassAuthenticated && (
            <button
              onClick={handleSignOutIdPass}
              onMouseEnter={playHover}
              className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 hover:bg-red-500/25 text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(239,68,68,0.2)]"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" /> Lock Terminal (Sign Out)
            </button>
          )}
          <div className="px-4 py-2 rounded-xl bg-[#111116] border border-white/10 text-xs font-mono text-white/60 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span>120 FPS TELEMETRY</span>
          </div>
        </div>
      </div>

      {/* 4 Volumetric Telemetry KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orders in Orbit", value: totalCount, icon: Sparkles, color: "text-white", border: "border-white/15" },
          { label: "Pending Kickoff", value: pendingCount, icon: Clock, color: "text-amber-400", border: "border-amber-400/30" },
          { label: "Active Engineering Sprints", value: inProgressCount, icon: PlayCircle, color: "text-cyan-400", border: "border-cyan-400/30" },
          { label: "Completed & Deployed", value: completedCount, icon: CheckCircle2, color: "text-emerald-400", border: "border-emerald-400/30" },
        ].map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onMouseEnter={playHover}
            className={`bg-[#0a0a0f] border ${s.border} rounded-2xl p-6 relative overflow-hidden shadow-xl group`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/[0.03] to-transparent rounded-bl-full pointer-events-none" />
            <div className="text-xs font-mono uppercase tracking-wider text-white/50 mb-3 flex items-center gap-2">
              <s.icon className={cn("w-4 h-4", s.color)} />
              {s.label}
            </div>
            <div className={cn("text-3xl sm:text-4xl font-display font-extrabold tracking-tight", s.color)}>
              {s.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Order Table Container */}
      <div className="bg-[#0a0a0f] border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Toolbar & Filter Bar */}
        <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/[0.015]">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search Order ID (#MRC-XXXX), client name, stack..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/60 border border-white/15 rounded-xl h-11 pl-10 pr-4 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 transition-all font-sans"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {["All", "pending", "in_progress", "completed"].map((st) => {
              const isActive = (filterStatus || "All") === st;
              return (
                <button
                  key={st}
                  onClick={() => {
                    playClick();
                    setFilterStatus(st === "All" ? undefined : st);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono uppercase tracking-wider border transition-all ${
                    isActive
                      ? "bg-cyan-400 text-black font-bold border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                      : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="uppercase tracking-widest text-[11px] font-mono font-semibold text-white/45 bg-white/[0.03]">
              <tr>
                <th className="px-6 py-4 border-b border-white/10">Order ID</th>
                <th className="px-6 py-4 border-b border-white/10">Client & Company</th>
                <th className="px-6 py-4 border-b border-white/10">Stack Package</th>
                <th className="px-6 py-4 border-b border-white/10">Investment</th>
                <th className="px-6 py-4 border-b border-white/10">Status</th>
                <th className="px-6 py-4 border-b border-white/10">Timeline</th>
                <th className="px-6 py-4 border-b border-white/10 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-white/50 font-sans">
                    No matching orders found in orbit. Try adjusting your search query or status filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id || order.orderId}
                    onClick={() => {
                      playHover();
                      setSelectedOrder(order);
                    }}
                    className="hover:bg-cyan-500/[0.04] transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 font-mono font-bold text-cyan-400 flex items-center gap-2">
                      <span>{order.orderId || `#MRC-${order.id}`}</span>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-display font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {order.customerName || "Enterprise Client"}
                      </div>
                      <div className="text-white/45 text-xs font-mono">{order.email || "client@domain.io"}</div>
                    </td>
                    <td className="px-6 py-4 text-white/80 font-sans">
                      {order.websiteType || order.stack || "Custom Three.js Ecosystem"}
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-emerald-400">
                      {order.budget
                        ? `${order.currency === "USD" ? "$" : "₹"}${order.budget.toLocaleString()}`
                        : "₹2,50,000"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider border shadow-sm",
                          order.status === "pending" && "bg-amber-400/15 text-amber-300 border-amber-400/40",
                          order.status === "in_progress" && "bg-cyan-400/15 text-cyan-300 border-cyan-400/40 shadow-[0_0_12px_rgba(0,240,255,0.3)]",
                          order.status === "completed" && "bg-emerald-400/15 text-emerald-300 border-emerald-400/40"
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full mr-2",
                            order.status === "pending" && "bg-amber-400",
                            order.status === "in_progress" && "bg-cyan-400 animate-ping",
                            order.status === "completed" && "bg-emerald-400"
                          )}
                        />
                        {order.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-white/60">{order.timeline || "2 Weeks"}</td>
                    <td className="px-6 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          const code = order.orderId || `#MRC-${order.id}`;
                          const loginUrl = `${window.location.origin}/client-login?code=${encodeURIComponent(code)}&name=${encodeURIComponent(order.customerName || "Client")}`;
                          navigator.clipboard.writeText(loginUrl);
                          playSuccess();
                          toast({
                            title: `ID Pass Login URL Copied: ${code}`,
                            description: `Direct unlock link copied to clipboard. Send this to ${order.customerName}!`,
                          });
                        }}
                        className="px-2.5 py-1.5 mr-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-400 text-cyan-300 hover:text-black font-mono text-[11px] uppercase tracking-wider transition-all border border-cyan-400/40 inline-flex items-center gap-1 shadow-sm"
                        title="Copy Client Dashboard Direct Access Link"
                      >
                        <span>🔗 Copy ID Link</span>
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="p-2.5 hover:bg-white/10 rounded-xl transition-colors outline-none text-white/70 hover:text-white inline-flex align-middle">
                          <MoreHorizontal className="w-5 h-5" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-[#111116] border-white/15 text-white p-2 rounded-2xl shadow-2xl">
                          <DropdownMenuLabel className="text-xs font-mono text-cyan-400 uppercase tracking-widest px-2 py-1">
                            Update Order Orbit
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-white/10 my-1" />
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(order.id || order.orderId, "pending")}
                            disabled={order.status === "pending"}
                            className="rounded-xl px-3 py-2 focus:bg-amber-500/20 focus:text-amber-300 cursor-pointer font-mono text-xs uppercase"
                          >
                            <Clock className="w-4 h-4 mr-2 text-amber-400" /> Pending Review
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(order.id || order.orderId, "in_progress")}
                            disabled={order.status === "in_progress"}
                            className="rounded-xl px-3 py-2 focus:bg-cyan-500/20 focus:text-cyan-300 cursor-pointer font-mono text-xs uppercase"
                          >
                            <PlayCircle className="w-4 h-4 mr-2 text-cyan-400" /> In Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleStatusChange(order.id || order.orderId, "completed")}
                            disabled={order.status === "completed"}
                            className="rounded-xl px-3 py-2 focus:bg-emerald-500/20 focus:text-emerald-300 cursor-pointer font-mono text-xs uppercase"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-400" /> Completed & Deployed
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over 3D Order Inspector Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black/85 backdrop-blur-2xl flex justify-end"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#0b0b10] border-l border-cyan-400/40 h-full overflow-y-auto p-6 sm:p-10 flex flex-col justify-between shadow-[0_0_80px_rgba(0,240,255,0.3)]"
            >
              <div className="space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
                      <span>{selectedOrder.orderId || `#MRC-${selectedOrder.id}`}</span>
                      <span>•</span>
                      <span>{selectedOrder.createdAt ? format(new Date(selectedOrder.createdAt), "MMM d, yyyy") : "Just Now"}</span>
                    </div>
                    <h2 className="text-3xl font-display font-extrabold text-white">{selectedOrder.customerName}</h2>
                    <span className="text-sm font-mono text-white/50">{selectedOrder.email}</span>
                  </div>

                  <button
                    onClick={() => {
                      playClick();
                      setSelectedOrder(null);
                    }}
                    className="w-11 h-11 rounded-full bg-white/10 hover:bg-red-500/20 hover:border-red-400 border border-white/20 flex items-center justify-center text-white transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Status Switch Controls */}
                <div className="p-5 rounded-2xl bg-black/60 border border-white/15">
                  <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-3">
                    Current Orbit Status (Click to update immediately)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["pending", "in_progress", "completed"] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(selectedOrder.id || selectedOrder.orderId, st)}
                        className={`py-3 px-3 rounded-xl font-mono text-xs uppercase tracking-wider border transition-all ${
                          selectedOrder.status === st
                            ? "bg-cyan-400 text-black font-extrabold border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.6)]"
                            : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                        }`}
                      >
                        {st.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Project Brief Details */}
                <div className="space-y-4 text-sm font-sans">
                  <h3 className="text-xs font-mono text-cyan-400 uppercase tracking-widest">Configurator Specification</h3>
                  <div className="grid grid-cols-2 gap-4 p-5 rounded-2xl bg-white/[0.03] border border-white/10">
                    <div>
                      <span className="text-xs font-mono text-white/40 block uppercase">Stack Package</span>
                      <span className="text-white font-bold">{selectedOrder.websiteType || "Custom 3D Stack"}</span>
                    </div>
                    <div>
                      <span className="text-xs font-mono text-white/40 block uppercase">Target Investment</span>
                      <span className="text-emerald-400 font-bold">
                        {selectedOrder.budget ? `₹${selectedOrder.budget.toLocaleString()}` : "₹2,50,000"}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs font-mono text-white/40 block uppercase">Target Timeline</span>
                      <span className="text-white font-bold">{selectedOrder.timeline || "2 Weeks"}</span>
                    </div>
                  </div>

                  {selectedOrder.features && selectedOrder.features.length > 0 && (
                    <div>
                      <span className="text-xs font-mono text-white/40 block uppercase mb-2">Activated Features</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedOrder.features.map((feat, idx) => (
                          <span key={idx} className="px-3 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-mono">
                            ✓ {feat}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedOrder.notes && (
                    <div>
                      <span className="text-xs font-mono text-white/40 block uppercase mb-2">Client Brief / Vision Notes</span>
                      <div className="p-4 rounded-xl bg-black/50 border border-white/10 text-white/80 leading-relaxed text-sm">
                        {selectedOrder.notes}
                      </div>
                    </div>
                  )}
                </div>

                {/* Internal Engineering Notes Editor */}
                <div>
                  <h3 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                    <span>Internal Engineering Notes (Admin Only)</span>
                    <span className="text-[10px] text-white/40">Not visible to client</span>
                  </h3>
                  <textarea
                    rows={4}
                    value={selectedOrder.adminNotes || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedOrder({ ...selectedOrder, adminNotes: val });
                    }}
                    placeholder="Add internal squad notes, GitHub repo links, staging URLs, or QA milestones..."
                    className="w-full p-4 rounded-2xl bg-black/70 border border-white/15 text-white text-sm focus:border-cyan-400 focus:outline-none transition-all font-sans"
                  />
                  <button
                    onClick={() => handleSaveAdminNotes(selectedOrder.id || selectedOrder.orderId, selectedOrder.adminNotes || "")}
                    className="mt-3 w-full py-3 rounded-xl bg-white/10 hover:bg-cyan-400 hover:text-black font-mono text-xs uppercase tracking-wider border border-white/15 transition-all font-bold"
                  >
                    Save Internal Notes
                  </button>
                </div>
              </div>

              {/* Footer CTA */}
              <div className="pt-6 border-t border-white/10 mt-8 flex justify-between items-center text-xs font-mono text-white/40">
                <span>MERCURY HQ TELEMETRY</span>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono uppercase"
                >
                  Close Inspector
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Order Injection Modal for Multi-Port/Multi-Tab Testing */}
      <AnimatePresence>
        {showImportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowImportModal(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-[#0a0a0f] border-2 border-cyan-400/50 rounded-3xl p-6 sm:p-8 shadow-[0_0_80px_rgba(0,240,255,0.25)] relative"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div>
                  <h3 className="text-xl font-display font-extrabold text-white">
                    Inject / Import Order
                  </h3>
                  <p className="text-xs text-white/50 font-sans mt-0.5">
                    Sync any Order Code created across separate ports (e.g. 1200 vs 1100).
                  </p>
                </div>
                <button
                  onClick={() => setShowImportModal(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleInjectOrder} className="space-y-4">
                <div>
                  <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2">
                    Order Code / ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. #MRC-8370-X"
                    value={importIdInput}
                    onChange={(e) => setImportIdInput(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-mono text-base font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. aashish"
                    value={importNameInput}
                    onChange={(e) => setImportNameInput(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none font-sans text-base font-medium"
                  />
                </div>

                <div className="pt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="flex-1 h-12 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 h-12 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-display font-extrabold text-xs uppercase shadow-[0_0_20px_rgba(0,240,255,0.4)]"
                  >
                    Inject into HQ
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Full Create Client ID Pass Modal (After checking Google Form) */}
      <AnimatePresence>
        {showAddOrderModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddOrderModal(false)}
            className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#0a0a0f] border-2 border-cyan-400/60 rounded-3xl p-6 sm:p-10 shadow-[0_0_100px_rgba(0,240,255,0.3)] relative my-8 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-5 border-b border-white/10 mb-6">
                <div>
                  <div className="inline-flex items-center gap-2 text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-1 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-400/30">
                    <Sparkles className="w-3 h-3 animate-spin" />
                    <span>[ GOOGLE FORM INTAKE REVIEW & ID PASS ASSIGNMENT ]</span>
                  </div>
                  <h3 className="text-2xl font-display font-extrabold text-white">
                    Create Client ID Pass & Order Orbit
                  </h3>
                  <p className="text-xs text-white/50 font-sans mt-0.5">
                    Assigned credentials allow client to instantly log into /client-login and monitor live engineering updates.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddOrderModal(false)}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors shrink-0"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateIdPassOrder} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2">
                      Assigned Order Code / ID Pass *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={formOrderId}
                        onChange={(e) => setFormOrderId(e.target.value)}
                        className="flex-1 h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-cyan-300 font-mono text-sm font-bold focus:border-cyan-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setFormOrderId(`#MRC-${Math.floor(1000 + Math.random() * 9000)}-X`)}
                        className="px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs border border-white/10"
                        title="Generate Random Code"
                      >
                        🎲
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2">
                      Registered Client Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alexander Vance"
                      value={formCustomerName}
                      onChange={(e) => setFormCustomerName(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 font-sans text-sm font-bold focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                      Client Email / Login Pass
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. alexander@vance.io"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                      Project Stack & Architecture
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Luxury Brand & 3D Configurator"
                      value={formWebsiteType}
                      onChange={(e) => setFormWebsiteType(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white placeholder-white/30 font-sans text-xs focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                      Initial Sprint Status
                    </label>
                    <select
                      value={formStatus}
                      onChange={(e: any) => setFormStatus(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white font-mono text-xs focus:border-cyan-400 focus:outline-none uppercase font-bold"
                    >
                      <option value="pending">Pending Review</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed & Deployed</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                      Investment Budget (₹)
                    </label>
                    <input
                      type="number"
                      value={formBudget}
                      onChange={(e) => setFormBudget(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-emerald-400 font-mono text-sm font-bold focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                      Target Timeline
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2 Weeks Priority Sprint"
                      value={formTimeline}
                      onChange={(e) => setFormTimeline(e.target.value)}
                      className="w-full h-12 px-4 rounded-xl bg-black/70 border border-white/20 text-white font-mono text-xs focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono text-cyan-400 uppercase tracking-wider block mb-2">
                    Client Brief / Requirements (From Google Form)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Paste the key features or notes from their Google Form submission..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full p-4 rounded-xl bg-black/70 border border-white/20 text-white text-xs font-sans focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-white/60 uppercase tracking-wider block mb-2">
                    Internal Director Kickoff Notes (Admin Only)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Kickoff call verified. Assigned to Lead R3F Squad."
                    value={formAdminNotes}
                    onChange={(e) => setFormAdminNotes(e.target.value)}
                    className="w-full p-4 rounded-xl bg-black/70 border border-white/20 text-white/80 text-xs font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowAddOrderModal(false)}
                    className="sm:w-1/3 h-14 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="sm:w-2/3 h-14 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-display font-extrabold text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(0,240,255,0.6)] flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>Create ID Pass & Push to Queue</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sidebar>
  );
}

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Upload,
  User,
  Building2,
  Mail,
  Phone,
  Instagram,
  MapPin,
  Sliders,
  Calendar,
  FileText,
  DollarSign,
  Globe,
  Bot,
  Layers,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";

interface WizardData {
  // Step 1
  name: string;
  company: string;
  email: string;
  phone: string;
  instagram: string;
  location: string;
  // Step 2
  businessType: string;
  websiteGoal: string;
  preferredStyle: string;
  competitors: string;
  inspirationUrl: string;
  // Step 3
  features: string[];
  // Step 4
  currency: "INR" | "USD";
  budget: number;
  // Step 5
  timeline: string;
  // Step 6
  notes: string;
}

const initialData: WizardData = {
  name: "",
  company: "",
  email: "",
  phone: "",
  instagram: "",
  location: "",
  businessType: "SaaS / Tech",
  websiteGoal: "High Conversion & ROI",
  preferredStyle: "Apple-Level Minimalism",
  competitors: "",
  inspirationUrl: "",
  features: ["Payments", "AI Integration", "Admin Dashboard"],
  currency: "INR",
  budget: 150000,
  timeline: "2 Weeks",
  notes: "",
};

const featureOptions = [
  { id: "Login", label: "User Login & Auth", icon: <User className="w-4 h-4" /> },
  { id: "Payments", label: "Stripe / Razorpay Payments", icon: <DollarSign className="w-4 h-4" /> },
  { id: "Booking", label: "Interactive Booking System", icon: <Calendar className="w-4 h-4" /> },
  { id: "Admin Dashboard", label: "Volumetric Admin Dashboard", icon: <Sliders className="w-4 h-4" /> },
  { id: "Chat", label: "Real-Time Live Chat / Support", icon: <Zap className="w-4 h-4" /> },
  { id: "AI", label: "Custom AI & LLM Integration", icon: <Bot className="w-4 h-4" /> },
  { id: "Blog", label: "Headless CMS Blog / Insights", icon: <FileText className="w-4 h-4" /> },
  { id: "Portfolio", label: "Interactive 3D Portfolio", icon: <Layers className="w-4 h-4" /> },
  { id: "E-Commerce", label: "3D E-Commerce Catalog", icon: <Globe className="w-4 h-4" /> },
  { id: "Anything Else", label: "Bespoke Shaders & Hardware", icon: <Sparkles className="w-4 h-4" /> },
];

export function BookingWizardSection({ preselectedService }: { preselectedService?: string }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<WizardData>(initialData);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");
  const { playClick, playHover, playSuccess, playExplode } = useMercuryAudio();

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({
        ...prev,
        businessType: preselectedService,
      }));
    }
  }, [preselectedService]);

  const handleNext = () => {
    if (step < 7) {
      playClick();
      setStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      playClick();
      setStep((prev) => prev - 1);
    }
  };

  const toggleFeature = (id: string) => {
    playHover();
    setFormData((prev) => {
      const exists = prev.features.includes(id);
      return {
        ...prev,
        features: exists ? prev.features.filter((f) => f !== id) : [...prev.features, id],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playExplode();
    const numId = Math.floor(1000 + Math.random() * 9000);
    const randomId = `#MRC-${numId}-X`;
    setOrderId(randomId);

    // Save newly created order into local storage so both Admin (/admin) and Client (/track) can track it immediately
    const newOrder = {
      id: numId,
      orderId: randomId,
      customerName: formData.name || "Alexander Vance",
      email: formData.email || "alexander@vance.io",
      websiteType: formData.businessType || "Custom 3D Stack",
      status: "pending" as const,
      budget: formData.budget,
      currency: formData.currency,
      timeline: formData.timeline,
      features: formData.features,
      notes: formData.notes || "Priority brief submitted via Configurator.",
      adminNotes: "Director kickoff initiated. Our R3F engineering squad is configuring your volumetric sandbox.",
      createdAt: new Date().toISOString(),
    };

    try {
      const fallbackList = [
        {
          id: 101,
          orderId: "#MRC-8924-X",
          customerName: "Alexander Vance",
          email: "alexander@vance.io",
          websiteType: "Luxury Brand & 3D Configurator",
          status: "in_progress" as const,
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
          status: "pending" as const,
          budget: 450000,
          currency: "INR",
          timeline: "ASAP Priority Sprint",
          features: ["AI Integration", "Real-Time WebSocket", "Cyberpunk HUD"],
          notes: "Need a high-density neural telemetry dashboard connecting directly to our multi-billion parameter LLM cluster.",
          adminNotes: "Pending kickoff verification call scheduled for Tuesday.",
          createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        },
      ];
      const stored = localStorage.getItem("mercury_mock_orders");
      const list = stored ? JSON.parse(stored) : fallbackList;
      const updatedList = [newOrder, ...list.filter((o: any) => o.orderId !== newOrder.orderId)];
      localStorage.setItem("mercury_mock_orders", JSON.stringify(updatedList));
      sessionStorage.setItem("mercury_prefill_code", randomId);
      sessionStorage.setItem("mercury_prefill_name", newOrder.customerName);
    } catch (err) {
      // ignore storage errors
    }

    setTimeout(() => {
      setIsSubmitted(true);
      playSuccess();
    }, 400);
  };

  return (
    <section id="booking" className="py-36 relative z-20 bg-[#050505] border-t border-white/10 overflow-hidden">
      {/* Background Lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-cyan-500/15 blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-4xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em] mb-4">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            [ LUXURY CONFIGURATOR ENGINE ]
          </div>
          <h2 className="text-4xl sm:text-6xl font-display font-extrabold text-white tracking-tight">
            Configure Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500">Dream Website.</span>
          </h2>
          <p className="text-sm sm:text-base text-white/60 font-sans mt-3 max-w-xl mx-auto">
            Experience an Apple-grade multi-step configuration process with transparent pricing and instant priority booking.
          </p>
        </div>

        {/* Success State */}
        <AnimatePresence mode="wait">
          {isSubmitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="p-8 sm:p-14 rounded-3xl bg-gradient-to-b from-[#0f1018] to-[#07070a] border-2 border-cyan-400 text-center shadow-[0_0_80px_rgba(0,240,255,0.35)] relative overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [0, 15, -15, 0] }}
                transition={{ duration: 0.8 }}
                className="w-24 h-24 rounded-3xl bg-cyan-400/20 border-2 border-cyan-400 flex items-center justify-center mx-auto mb-8 text-cyan-300 shadow-[0_0_40px_rgba(0,240,255,0.8)]"
              >
                <CheckCircle2 className="w-12 h-12" />
              </motion.div>

              <div className="text-xs font-mono text-cyan-400 uppercase tracking-[0.3em] mb-2">
                [ ORDER ORBIT CONFIRMED • {orderId} ]
              </div>

              <h3 className="text-3xl sm:text-5xl font-display font-extrabold text-white mb-4">
                Your vision has entered our orbit.
              </h3>

              <p className="text-white/70 font-sans max-w-xl mx-auto mb-8 leading-relaxed text-sm sm:text-base">
                Thank you, <span className="text-white font-bold">{formData.name || "Founder"}</span> from <span className="text-cyan-300 font-bold">{formData.company || "Your Company"}</span>. Our lead engineering director has received your priority brief and is setting up your sandbox right now.
              </p>

              {/* Receipt Box */}
              <div className="max-w-md mx-auto p-6 rounded-2xl bg-black/60 border border-white/15 text-left mb-8 space-y-3 text-xs font-mono">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-white/50">Stack Package:</span>
                  <span className="text-cyan-300 font-bold">{formData.businessType}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-white/50">Selected Style:</span>
                  <span className="text-white font-bold">{formData.preferredStyle}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-white/50">Features Count:</span>
                  <span className="text-white font-bold">{formData.features.length} Activated</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-white/50">Target Timeline:</span>
                  <span className="text-white font-bold">{formData.timeline}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-white/50">Estimated Investment:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {formData.currency === "INR" ? `₹${formData.budget.toLocaleString()}` : `$${formData.budget.toLocaleString()}`}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <a
                  href={`/track?code=${encodeURIComponent(orderId)}&name=${encodeURIComponent(formData.name || "Alexander Vance")}`}
                  onClick={playClick}
                  className="py-4 px-8 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-display font-bold text-sm uppercase tracking-wider shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all hover:scale-105"
                >
                  Track Order {orderId}
                </a>
                <button
                  onClick={() => {
                    playClick();
                    setIsSubmitted(false);
                    setStep(1);
                  }}
                  className="py-4 px-8 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider border border-white/15 transition-all"
                >
                  Configure Another Project
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6 sm:p-12 rounded-3xl bg-[#0a0a0e] border border-white/15 backdrop-blur-2xl shadow-[0_25px_60px_rgba(0,0,0,0.9)] relative"
            >
              {/* Progress Bar at Top */}
              <div className="mb-10">
                <div className="flex justify-between items-center text-xs font-mono text-white/50 uppercase tracking-widest mb-3">
                  <span>STEP {step} OF 7</span>
                  <span className="text-cyan-400 font-bold">
                    {step === 1 && "01 • IDENTITY"}
                    {step === 2 && "02 • STRATEGY & GOAL"}
                    {step === 3 && "03 • FEATURE ARCHITECTURE"}
                    {step === 4 && "04 • INVESTMENT TIERS"}
                    {step === 5 && "05 • TIMELINE HORIZON"}
                    {step === 6 && "06 • CUSTOM SPECIFICATIONS"}
                    {step === 7 && "07 • FINAL REVIEW & LAUNCH"}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 shadow-[0_0_15px_#00f0ff]"
                    initial={{ width: `${((step - 1) / 7) * 100}%` }}
                    animate={{ width: `${(step / 7) * 100}%` }}
                    transition={{ duration: 0.35, ease: "easeInOut" }}
                  />
                </div>
              </div>

              {/* Step 1: Identity */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-6">
                    Let’s start with your identity.
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-cyan-400" /> Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Alexander Vance"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50 transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-cyan-400" /> Company / Brand Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vance Aerospace / Quantum"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-cyan-400" /> Professional Email *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="alexander@vance.io"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-cyan-400" /> Phone Number / WhatsApp
                      </label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 890-2345"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <Instagram className="w-3.5 h-3.5 text-cyan-400" /> Instagram Handle
                      </label>
                      <input
                        type="text"
                        placeholder="@alexander.vance"
                        value={formData.instagram}
                        onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Location / Timezone
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. San Francisco / Dubai / London"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Strategy */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white">
                    Define your digital architecture.
                  </h3>

                  <div>
                    <label className="text-xs font-mono text-cyan-400 uppercase tracking-widest block mb-3">
                      1. Business / Project Type
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {["SaaS / Tech", "E-Commerce", "Luxury Brand", "Real Estate", "Restaurant", "AI Startup", "Agency", "Other"].map((bType) => (
                        <button
                          key={bType}
                          type="button"
                          onClick={() => { playClick(); setFormData({ ...formData, businessType: bType }); }}
                          className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                            formData.businessType === bType
                              ? "bg-cyan-400 text-black border-cyan-400 shadow-[0_0_18px_rgba(0,240,255,0.6)] font-bold"
                              : "bg-black/50 text-white/70 border-white/15 hover:border-white/40"
                          }`}
                        >
                          {bType}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-cyan-400 uppercase tracking-widest block mb-3">
                      2. Primary Website Goal
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        "High Conversion & Lead Gen",
                        "Prestige Brand Authority & Awwwards",
                        "Sub-Second 3D E-Commerce Checkout",
                        "Interactive AI & Shaders Demo",
                      ].map((goal) => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => { playClick(); setFormData({ ...formData, websiteGoal: goal }); }}
                          className={`p-4 rounded-xl text-sm font-semibold border text-left flex items-center justify-between transition-all ${
                            formData.websiteGoal === goal
                              ? "bg-cyan-950/70 text-cyan-300 border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.3)]"
                              : "bg-black/50 text-white/70 border-white/15 hover:border-white/30"
                          }`}
                        >
                          <span>{goal}</span>
                          {formData.websiteGoal === goal && <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-cyan-400 uppercase tracking-widest block mb-3">
                      3. Preferred Aesthetic Style
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {["Apple-Level Minimalism", "Linear / Nothing Dark", "Futuristic Cyberpunk", "Luxury Editorial"].map((style) => (
                        <button
                          key={style}
                          type="button"
                          onClick={() => { playClick(); setFormData({ ...formData, preferredStyle: style }); }}
                          className={`p-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
                            formData.preferredStyle === style
                              ? "bg-cyan-400 text-black border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.5)] font-bold"
                              : "bg-black/50 text-white/70 border-white/15 hover:border-white/30"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-mono text-white/70 uppercase tracking-wider mb-2 block">
                      Competitors / Sites You Admire (Optional URL or notes)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. apple.com/mac-pro, linear.app, tesla.com"
                      value={formData.competitors}
                      onChange={(e) => setFormData({ ...formData, competitors: e.target.value })}
                      className="w-full h-12 px-4 rounded-xl bg-black/60 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 3: Features */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
                      Select features needed in your ecosystem.
                    </h3>
                    <p className="text-sm text-white/50 font-sans">
                      Our modular engineering stack allows us to plug in any of these enterprise capabilities seamlessly.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                    {featureOptions.map((feat) => {
                      const isSelected = formData.features.includes(feat.id);
                      return (
                        <div
                          key={feat.id}
                          onClick={() => toggleFeature(feat.id)}
                          className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all select-none ${
                            isSelected
                              ? "bg-cyan-950/60 border-cyan-400 text-cyan-200 shadow-[0_0_25px_rgba(0,240,255,0.3)]"
                              : "bg-black/50 border-white/10 text-white/70 hover:border-white/25"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-xl ${isSelected ? "bg-cyan-400/20 text-cyan-300" : "bg-white/5 text-white/50"}`}>
                              {feat.icon}
                            </div>
                            <span className="font-display font-semibold text-sm">{feat.label}</span>
                          </div>
                          <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                            isSelected ? "bg-cyan-400 border-cyan-400 text-black" : "border-white/20 text-transparent"
                          }`}>
                            ✓
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Budget Slider */}
              {step === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-display font-bold text-white">
                        Investment & Budget Horizon
                      </h3>
                      <p className="text-sm text-white/50 font-sans mt-1">
                        Select your preferred currency and adjust the investment slider.
                      </p>
                    </div>

                    <div className="flex items-center rounded-full bg-black border border-white/15 p-1 self-start">
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          setFormData({ ...formData, currency: "INR", budget: 150000 });
                        }}
                        className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase transition-all ${
                          formData.currency === "INR" ? "bg-cyan-400 text-black font-bold shadow" : "text-white/60 hover:text-white"
                        }`}
                      >
                        ₹ INR (Rupee)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          setFormData({ ...formData, currency: "USD", budget: 15000 });
                        }}
                        className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase transition-all ${
                          formData.currency === "USD" ? "bg-cyan-400 text-black font-bold shadow" : "text-white/60 hover:text-white"
                        }`}
                      >
                        $ USD (Dollar)
                      </button>
                    </div>
                  </div>

                  {/* Budget Display Card */}
                  <div className="p-8 rounded-3xl bg-black/70 border border-cyan-400/40 text-center shadow-[0_0_40px_rgba(0,240,255,0.15)]">
                    <div className="text-xs font-mono text-cyan-300 uppercase tracking-widest mb-2">
                      [ TARGET INVESTMENT TIER ]
                    </div>
                    <div className="text-5xl sm:text-7xl font-display font-extrabold text-white tracking-tight my-4">
                      {formData.currency === "INR" ? `₹${formData.budget.toLocaleString()}` : `$${formData.budget.toLocaleString()}`}
                      <span className="text-2xl sm:text-3xl text-cyan-400 font-normal">+</span>
                    </div>

                    {/* Tier Badge */}
                    <div className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 text-xs font-mono uppercase tracking-wider">
                      {formData.currency === "INR" ? (
                        formData.budget < 50000
                          ? "Starter MVP Sprint • Rapid 10-Day Launch"
                          : formData.budget < 250000
                          ? "Pro Business Stack • Custom Shaders & CMS"
                          : "Enterprise Prestige • 3D R3F Engine & VIP Dedicated Team"
                      ) : (
                        formData.budget < 5000
                          ? "Starter MVP Sprint • Rapid 10-Day Launch"
                          : formData.budget < 25000
                          ? "Pro Business Stack • Custom Shaders & CMS"
                          : "Enterprise Prestige • 3D R3F Engine & VIP Dedicated Team"
                      )}
                    </div>

                    {/* Slider Input */}
                    <div className="mt-10 px-4">
                      <input
                        type="range"
                        min={formData.currency === "INR" ? 5000 : 1000}
                        max={formData.currency === "INR" ? 500000 : 100000}
                        step={formData.currency === "INR" ? 5000 : 1000}
                        value={formData.budget}
                        onChange={(e) => {
                          playHover();
                          setFormData({ ...formData, budget: Number(e.target.value) });
                        }}
                        className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
                      />
                      <div className="flex justify-between text-xs font-mono text-white/40 mt-3">
                        <span>{formData.currency === "INR" ? "₹5,000" : "$1,000"}</span>
                        <span>{formData.currency === "INR" ? "₹2,50,000" : "$50,000"}</span>
                        <span>{formData.currency === "INR" ? "₹5,00,000+" : "$100,000+"}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Timeline */}
              {step === 5 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
                    Select your launch timeline.
                  </h3>
                  <p className="text-sm text-white/50 font-sans mb-6">
                    We adapt our engineering sprint velocity to your exact target release date.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { title: "ASAP (Priority Sprint)", desc: "Immediate squad assignment with daily standups and 7-day initial beta deployment." },
                      { title: "1 Week", desc: "Fast-track design & engineering pipeline tailored for immediate product announcements." },
                      { title: "2 Weeks", desc: "Our recommended standard milestone cadence with comprehensive QA and 3D polish." },
                      { title: "1 Month", desc: "Deep enterprise discovery, extensive user testing, and multi-tier backend integration." },
                      { title: "Flexible", desc: "Scheduled around your upcoming quarterly roadmaps with phased deliverables." },
                    ].map((timeItem) => (
                      <div
                        key={timeItem.title}
                        onClick={() => {
                          playClick();
                          setFormData({ ...formData, timeline: timeItem.title });
                        }}
                        className={`p-6 rounded-2xl border cursor-pointer transition-all ${
                          formData.timeline === timeItem.title
                            ? "bg-cyan-950/70 border-cyan-400 text-white shadow-[0_0_30px_rgba(0,240,255,0.35)]"
                            : "bg-black/50 border-white/15 text-white/70 hover:border-white/30"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg font-display font-bold">{timeItem.title}</span>
                          {formData.timeline === timeItem.title && <CheckCircle2 className="w-5 h-5 text-cyan-400" />}
                        </div>
                        <p className="text-xs text-white/55 font-sans leading-relaxed">{timeItem.desc}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 6: Notes */}
              {step === 6 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <h3 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
                    Additional Notes & Custom Vision
                  </h3>
                  <p className="text-sm text-white/50 font-sans">
                    Share any unique requirements, confidential NDA needs, specific API integrations, or special instructions.
                  </p>

                  <div className="relative">
                    <textarea
                      rows={6}
                      placeholder="Describe your vision right here... e.g. We need an interactive 3D particle sphere that reacts to scroll, plus automated Stripe invoice generation and a custom CMS for our editorial team."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full p-5 rounded-2xl bg-black/70 border border-white/15 text-white placeholder-white/30 focus:border-cyan-400 focus:outline-none transition-all font-sans leading-relaxed text-sm sm:text-base"
                    />
                    <div className="absolute bottom-4 right-4 text-xs font-mono text-white/40">
                      {formData.notes.length} characters
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 7: Review */}
              {step === 7 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                  <div className="text-center">
                    <h3 className="text-2xl sm:text-4xl font-display font-extrabold text-white mb-2">
                      Review Your Orbit Specification
                    </h3>
                    <p className="text-sm text-white/50 font-sans">
                      Verify your details before launching your project request directly into our engineering pipeline.
                    </p>
                  </div>

                  <div className="p-6 sm:p-8 rounded-3xl bg-black/60 border border-cyan-400/30 space-y-4 text-sm font-sans">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-white/10 pb-4">
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Client Name</span>
                        <span className="text-white font-bold text-base">{formData.name || "Alexander Vance"}</span>
                      </div>
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Company / Brand</span>
                        <span className="text-cyan-300 font-bold text-base">{formData.company || "Vance Global"}</span>
                      </div>
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Email Address</span>
                        <span className="text-white font-medium">{formData.email || "alexander@vance.io"}</span>
                      </div>
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Target Timeline</span>
                        <span className="text-emerald-400 font-bold">{formData.timeline}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-white/10 pb-4">
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Stack Package</span>
                        <span className="text-white font-bold">{formData.businessType}</span>
                      </div>
                      <div>
                        <span className="text-xs font-mono text-white/40 uppercase block">Target Aesthetic</span>
                        <span className="text-white font-bold">{formData.preferredStyle}</span>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-4">
                      <span className="text-xs font-mono text-white/40 uppercase block mb-2">Activated Features</span>
                      <div className="flex flex-wrap gap-1.5">
                        {formData.features.map((f, idx) => (
                          <span key={idx} className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-mono">
                            ✓ {f}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <span className="text-xs font-mono text-white/60 uppercase">Total Target Investment:</span>
                      <span className="text-2xl sm:text-3xl font-display font-extrabold text-cyan-400">
                        {formData.currency === "INR" ? `₹${formData.budget.toLocaleString()}` : `$${formData.budget.toLocaleString()}`}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Bottom Navigation Buttons */}
              <div className="mt-12 pt-6 border-t border-white/10 flex justify-between items-center">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="h-12 px-6 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> Previous
                  </button>
                ) : (
                  <div />
                )}

                {step < 7 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="h-12 px-8 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-display font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all hover:scale-105"
                  >
                    Next Step <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="h-14 px-10 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black font-display font-extrabold text-sm uppercase tracking-widest flex items-center gap-2 shadow-[0_0_40px_rgba(0,240,255,0.8)] transition-all hover:scale-105 animate-bounce"
                  >
                    <span>Confirm & Launch Project</span>
                    <Sparkles className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

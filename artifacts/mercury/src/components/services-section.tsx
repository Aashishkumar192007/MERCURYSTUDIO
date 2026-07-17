import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Code2,
  Building2,
  UserCheck,
  UtensilsCrossed,
  Home,
  Sparkles,
  Bot,
  LayoutTemplate,
  CalendarCheck,
  ShoppingBag,
  Cpu,
  BarChart3,
  Search,
  ShieldCheck,
  Palette,
  ArrowUpRight,
} from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";

export interface ServiceItem {
  title: string;
  category: string;
  desc: string;
  icon: React.ReactNode;
  tags: string[];
}

const servicesList: ServiceItem[] = [
  {
    title: "Custom Websites",
    category: "Bespoke Engineering",
    desc: "Tailor-made digital experiences crafted from the ground up with Three.js, React, and GPU-accelerated shaders.",
    icon: <Code2 className="w-6 h-6 text-cyan-400" />,
    tags: ["Three.js", "R3F", "WebGL", "Custom Shaders"],
  },
  {
    title: "Business Websites",
    category: "Corporate Authority",
    desc: "High-authority, ultra-fast corporate portals engineered to establish market dominance and drive high-ticket enterprise leads.",
    icon: <Building2 className="w-6 h-6 text-blue-400" />,
    tags: ["Enterprise Lead Gen", "CMS", "AAA Performance"],
  },
  {
    title: "Portfolio Websites",
    category: "Creator & Founder",
    desc: "Award-winning personal showcases for elite founders, creative directors, architects, and venture capitalists.",
    icon: <UserCheck className="w-6 h-6 text-purple-400" />,
    tags: ["Awwwards Grade", "Minimalist", "Editorial"],
  },
  {
    title: "Restaurant Websites",
    category: "Hospitality & Dining",
    desc: "Immersive culinary journeys featuring interactive 3D table reservations, dynamic menus, and sensory visual storytelling.",
    icon: <UtensilsCrossed className="w-6 h-6 text-amber-400" />,
    tags: ["Table Reservation", "Interactive Menu", "Visual Dining"],
  },
  {
    title: "Real Estate Websites",
    category: "Luxury Property",
    desc: "Volumetric 3D property walkthroughs, architectural renders, and interactive floor plans for premier developments.",
    icon: <Home className="w-6 h-6 text-emerald-400" />,
    tags: ["3D Walkthrough", "Virtual Tours", "Interactive Map"],
  },
  {
    title: "Luxury Brand Websites",
    category: "High-End Prestige",
    desc: "Cinematic, Apple-keynote style microsites engineered specifically for luxury watches, fashion houses, and supercars.",
    icon: <Sparkles className="w-6 h-6 text-yellow-300" />,
    tags: ["Kinetic Typography", "Sub-Millisecond", "Cinematic Motion"],
  },
  {
    title: "AI Websites",
    category: "Artificial Intelligence",
    desc: "Futuristic web interfaces integrated directly with OpenAI, Claude, and custom LLMs for next-generation AI startups.",
    icon: <Bot className="w-6 h-6 text-cyan-300" />,
    tags: ["LLM Integration", "Real-Time Streaming", "Cyberpunk HUD"],
  },
  {
    title: "Landing Pages",
    category: "High Conversion",
    desc: "Hyper-optimized conversion machines built with behavioral psychology and micro-animations to maximize ROI.",
    icon: <LayoutTemplate className="w-6 h-6 text-pink-400" />,
    tags: ["A/B Tested", "Micro-Interactions", "Instant Load"],
  },
  {
    title: "Booking Systems",
    category: "Automated Workflows",
    desc: "Seamless calendar integration, automated payments, and custom scheduling portals with zero friction.",
    icon: <CalendarCheck className="w-6 h-6 text-sky-400" />,
    tags: ["Stripe Connect", "Calendar Sync", "Real-Time Availability"],
  },
  {
    title: "E-Commerce Stores",
    category: "Next-Gen Retail",
    desc: "High-converting online flagships with 3D product configurators, instant checkout, and personalized AI shopping assistants.",
    icon: <ShoppingBag className="w-6 h-6 text-indigo-400" />,
    tags: ["3D Product Configurator", "Shopify Plus", "Sub-Second"],
  },
  {
    title: "Web Apps",
    category: "Full-Stack Software",
    desc: "Robust, mission-critical SaaS platforms engineered with Next.js App Router, TypeScript, and real-time database sync.",
    icon: <Cpu className="w-6 h-6 text-cyan-400" />,
    tags: ["Next.js 15", "Supabase", "Real-Time WebSocket"],
  },
  {
    title: "Custom Dashboards",
    category: "Internal Systems",
    desc: "Volumetric data visualization, real-time metrics HUDs, and sleek administrative portals for high-velocity teams.",
    icon: <BarChart3 className="w-6 h-6 text-blue-500" />,
    tags: ["Volumetric Charts", "Dark Mode", "High Density"],
  },
  {
    title: "SEO Optimization",
    category: "Organic Dominance",
    desc: "Core Web Vitals perfection, semantic structure, schema markup, and programmatic SEO architecture to own page one.",
    icon: <Search className="w-6 h-6 text-teal-400" />,
    tags: ["100/100 Lighthouse", "Schema Markup", "Lightning Indexing"],
  },
  {
    title: "Maintenance",
    category: "Dedicated Care",
    desc: "24/7 security monitoring, instantaneous bug fixes, continuous CI/CD upgrades, and dedicated engineering support.",
    icon: <ShieldCheck className="w-6 h-6 text-green-400" />,
    tags: ["99.99% Uptime", "24/7 SLA", "Instant Hotfixes"],
  },
  {
    title: "Brand Identity",
    category: "Visual Architecture",
    desc: "Complete design systems, 3D icon sets, typographic scale, and sonic branding that define the future of your brand.",
    icon: <Palette className="w-6 h-6 text-violet-400" />,
    tags: ["Design Systems", "3D Iconography", "Sonic Branding"],
  },
];

function ServiceCard({ service, index, onSelectService }: { service: ServiceItem; index: number; onSelectService: (title: string) => void }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const { playHover, playClick } = useMercuryAudio();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -y * 14, y: x * 14 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={playHover}
      onClick={() => {
        playClick();
        onSelectService(service.title);
      }}
      className="group relative rounded-3xl p-7 bg-[#0a0a0d] border border-white/10 hover:border-cyan-400/60 backdrop-blur-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden shadow-[0_15px_40px_rgba(0,0,0,0.8)] [perspective:1000px]"
      style={{
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0px)`,
      }}
      data-cursor="config"
      data-cursor-label="CONFIGURE"
    >
      {/* Dynamic Laser Glow Top Border */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_15px_#00f0ff]" />
      
      {/* Volumetric Hover Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/[0.06] to-blue-600/[0.04] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:border-cyan-400/40 transition-all duration-300 relative shadow-inner">
            <div className="absolute inset-0 rounded-2xl bg-cyan-400/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            {service.icon}
          </div>
          <span className="text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full bg-white/5 text-white/50 border border-white/10 group-hover:border-cyan-400/30 group-hover:text-cyan-300 transition-all">
            {service.category}
          </span>
        </div>

        <h3 className="text-2xl font-display font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors flex items-center justify-between">
          <span>{service.title}</span>
          <ArrowUpRight className="w-5 h-5 text-white/30 group-hover:text-cyan-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
        </h3>

        <p className="text-sm text-white/65 leading-relaxed mb-6 font-sans">
          {service.desc}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/5">
        {service.tags.map((tag, tIdx) => (
          <span
            key={tIdx}
            className="text-[10px] font-mono tracking-wider px-2.5 py-1 rounded-lg bg-white/[0.03] text-white/50 border border-white/5 group-hover:border-cyan-400/20 group-hover:text-cyan-200/90 transition-all"
          >
            #{tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export function ServicesSection({ onSelectService }: { onSelectService: (title: string) => void }) {
  return (
    <section id="services" className="py-36 relative z-20 bg-[#050505] border-t border-white/10 overflow-hidden">
      {/* Background Lighting Orbs */}
      <div className="absolute top-1/4 left-10 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em] mb-6 shadow-[0_0_20px_rgba(0,240,255,0.2)]"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            [ 15 BESPOKE ENGINEERING STACKS ]
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-extrabold tracking-tight text-white mb-6 drop-shadow-xl"
          >
            Engineered For{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500">
              Absolute Dominance.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-white/65 leading-relaxed font-sans"
          >
            Every digital product we deploy is built with Apple-grade precision, sub-millisecond responsiveness, and breathtaking 3D aesthetics. Click any stack to configure your project.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicesList.map((srv, idx) => (
            <ServiceCard key={idx} service={srv} index={idx} onSelectService={onSelectService} />
          ))}
        </div>
      </div>
    </section>
  );
}

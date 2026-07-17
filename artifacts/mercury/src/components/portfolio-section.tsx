import React, { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, X, Monitor, Smartphone, Layers, ExternalLink, CheckCircle2 } from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";
import ecommerceImg from "@assets/generated_images/project-ecommerce.jpg";
import analyticsImg from "@assets/generated_images/project-analytics.jpg";
import portfolioImg from "@assets/generated_images/project-portfolio.jpg";

gsap.registerPlugin(ScrollTrigger);

export interface ProjectData {
  id: string;
  title: string;
  category: string;
  client: string;
  year: string;
  image: string;
  description: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  liveUrl: string;
}

const projectsList: ProjectData[] = [
  {
    id: "quantum-watches",
    title: "Quantum Chronographs",
    category: "Luxury E-Commerce & 3D Configurator",
    client: "Quantum Geneve",
    year: "2026",
    image: ecommerceImg,
    description: "An ultra-luxury e-commerce flagship for Swiss tourbillon timepieces, featuring real-time 3D watch customization, micro-reflections, and instant sub-100ms Stripe checkout.",
    stack: ["Next.js 15", "React Three Fiber", "Tailwind CSS", "Stripe Plus", "GSAP Scroll"],
    metrics: [
      { label: "Conversion Lift", value: "+340%" },
      { label: "Average Session", value: "6m 14s" },
      { label: "Lighthouse Score", value: "100/100" },
    ],
    liveUrl: "https://quantum.mercury.agency",
  },
  {
    id: "neural-labs",
    title: "Neural Core OS",
    category: "AI Volumetric Dashboard",
    client: "Neural Labs Inc.",
    year: "2026",
    image: analyticsImg,
    description: "A real-time volumetric data processing dashboard for generative AI models, visualizing multi-billion parameter neural weights with cyberpunk neon telemetry.",
    stack: ["TypeScript", "WebGL Shaders", "Supabase Realtime", "Recharts 3D", "Zod"],
    metrics: [
      { label: "Data Latency", value: "0.2ms" },
      { label: "Active Enterprise Users", value: "85,000+" },
      { label: "System Uptime", value: "99.999%" },
    ],
    liveUrl: "https://neural.mercury.agency",
  },
  {
    id: "apex-architecture",
    title: "Apex Horizon Towers",
    category: "Real Estate & 3D Walkthrough",
    client: "Apex Development Dubai",
    year: "2025",
    image: portfolioImg,
    description: "An immersive architectural showcase allowing international buyers to explore penthouse suites via interactive 3D floor plans and time-of-day solar lighting controls.",
    stack: ["Three.js", "Lenis Smooth Scroll", "React Hook Form", "Cloudinary CDN", "Framer Motion"],
    metrics: [
      { label: "Penthouse Sales Closed", value: "$180M+" },
      { label: "Virtual Tour Engagement", value: "94%" },
      { label: "Mobile Performance", value: "60 FPS" },
    ],
    liveUrl: "https://apex.mercury.agency",
  },
  {
    id: "omakase-kyoto",
    title: "Omakase Kyoto",
    category: "Sensory Hospitality Experience",
    client: "Chef K. Sato Studio",
    year: "2026",
    image: ecommerceImg,
    description: "A sensory dining reservation portal blending Japanese wabi-sabi minimalism with subtle water ripple shaders and exclusive VIP table booking.",
    stack: ["React 19", "Web Audio API", "Tailwind CSS", "Resend API", "Vercel Edge"],
    metrics: [
      { label: "Booking Fill Rate", value: "100%" },
      { label: "Waitlist Size", value: "14,000+" },
      { label: "Design Awards Won", value: "Awwwards SOTD" },
    ],
    liveUrl: "https://kyoto.mercury.agency",
  },
  {
    id: "veloce-supercars",
    title: "Veloce Hypercars",
    category: "Automotive 3D Showroom",
    client: "Veloce Automobil Modena",
    year: "2026",
    image: analyticsImg,
    description: "A breathtaking interactive supercar configurator with real-time carbon fiber shaders, aerodynamic wind tunnel simulations, and instant bespoke inquiry submission.",
    stack: ["R3F", "GLSL Shaders", "Next.js App Router", "Zustand", "Tailwind"],
    metrics: [
      { label: "Configurator Sessions", value: "450,000+" },
      { label: "VIP Lead Rate", value: "18.4%" },
      { label: "Asset Load Time", value: "0.8s" },
    ],
    liveUrl: "https://veloce.mercury.agency",
  },
];

function FloatingGlassCard({ project, onClick }: { project: ProjectData; onClick: () => void }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const { playHover, playClick } = useMercuryAudio();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -y * 18, y: x * 18 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={playHover}
      onClick={() => {
        playClick();
        onClick();
      }}
      className="group relative w-[82vw] sm:w-[500px] lg:w-[580px] h-[520px] rounded-3xl bg-[#0a0a0e]/85 border border-white/15 hover:border-cyan-400/70 backdrop-blur-2xl p-6 flex flex-col justify-between shrink-0 cursor-pointer shadow-[0_25px_60px_rgba(0,0,0,0.9)] transition-all duration-300 overflow-hidden [perspective:1200px]"
      style={{
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(0px)`,
      }}
      data-cursor="view"
      data-cursor-label="VIEW CASE"
    >
      {/* Top Laser Border */}
      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_20px_#00f0ff]" />

      {/* Project Image Box with Parallax Scale */}
      <div className="relative w-full h-[62%] rounded-2xl overflow-hidden border border-white/10 group-hover:border-cyan-400/40 transition-colors shadow-inner">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover transform scale-100 group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        {/* Category Pill */}
        <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-black/70 border border-white/20 backdrop-blur-md text-xs font-mono text-cyan-300 uppercase tracking-wider">
          {project.category}
        </div>

        {/* Year & Client */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end text-white">
          <div>
            <span className="text-[10px] font-mono text-white/50 block tracking-widest">{project.client}</span>
            <span className="text-xl font-display font-bold group-hover:text-cyan-300 transition-colors">{project.title}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center group-hover:bg-cyan-400 group-hover:text-black transition-all">
            <ArrowUpRight className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Bottom Description & Stack */}
      <div className="pt-4 flex flex-col justify-between flex-1">
        <p className="text-sm text-white/65 font-sans line-clamp-2 leading-relaxed">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/10">
          {project.stack.slice(0, 4).map((item, idx) => (
            <span
              key={idx}
              className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-lg bg-white/5 text-white/60 border border-white/5 group-hover:border-cyan-400/30 group-hover:text-cyan-300 transition-all"
            >
              #{item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Fullscreen Cinematic Modal
function FullscreenProjectModal({ project, onClose }: { project: ProjectData | null; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"desktop" | "mobile" | "shaders">("desktop");
  const { playClick, playHover } = useMercuryAudio();

  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-[10000] bg-black/92 backdrop-blur-3xl flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
      >
        <motion.div
          initial={{ scale: 0.9, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 40 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-6xl bg-[#0b0b10] border border-cyan-400/40 rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(0,240,255,0.25)] my-auto max-h-[90vh] flex flex-col"
        >
          {/* Top Header Bar */}
          <div className="p-6 sm:p-8 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">
                <span>{project.client}</span>
                <span>•</span>
                <span>{project.year}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white">
                {project.title}
              </h2>
            </div>

            <button
              onClick={() => {
                playClick();
                onClose();
              }}
              onMouseEnter={playHover}
              className="w-12 h-12 rounded-full bg-white/10 hover:bg-red-500/20 hover:border-red-400 border border-white/20 flex items-center justify-center text-white transition-all scale-90 sm:scale-100"
              title="Close Case Study"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Modal Body Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
            {/* Left Preview Area */}
            <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between bg-black/40">
              {/* Preview Switcher Tabs */}
              <div className="flex items-center gap-3 mb-6">
                <button
                  onClick={() => { playClick(); setActiveTab("desktop"); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center gap-2 border transition-all ${
                    activeTab === "desktop"
                      ? "bg-cyan-400 text-black font-bold border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.6)]"
                      : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                  }`}
                >
                  <Monitor className="w-4 h-4" /> 8K Desktop
                </button>
                <button
                  onClick={() => { playClick(); setActiveTab("mobile"); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center gap-2 border transition-all ${
                    activeTab === "mobile"
                      ? "bg-cyan-400 text-black font-bold border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.6)]"
                      : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-4 h-4" /> Mobile OLED
                </button>
                <button
                  onClick={() => { playClick(); setActiveTab("shaders"); }}
                  className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center gap-2 border transition-all ${
                    activeTab === "shaders"
                      ? "bg-cyan-400 text-black font-bold border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.6)]"
                      : "bg-white/5 text-white/60 border-white/10 hover:text-white"
                  }`}
                >
                  <Layers className="w-4 h-4" /> Wireframe HUD
                </button>
              </div>

              {/* Live Image Box */}
              <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 bg-black shadow-2xl flex items-center justify-center">
                <img
                  src={project.image}
                  alt={project.title}
                  className={`w-full h-full object-cover transition-all duration-500 ${
                    activeTab === "mobile" ? "max-w-[280px] rounded-[36px] border-4 border-gray-800 my-4" : ""
                  } ${activeTab === "shaders" ? "filter hue-rotate-180 invert-[0.15] contrast-150" : ""}`}
                />
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/50 text-[10px] font-mono text-cyan-300 uppercase animate-pulse">
                  [ LIVE SIMULATION ACTIVE ]
                </div>
              </div>
            </div>

            {/* Right Case Study Details */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-8">
              <div>
                <h3 className="text-xl font-display font-bold text-white mb-3">Project Overview</h3>
                <p className="text-white/70 font-sans leading-relaxed text-sm sm:text-base mb-6">
                  {project.description}
                </p>

                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-3">Key Performance Metrics</h4>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {project.metrics.map((m, i) => (
                    <div key={i} className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center">
                      <div className="text-lg sm:text-xl font-display font-extrabold text-cyan-300 mb-1">{m.value}</div>
                      <div className="text-[10px] font-mono text-white/50 uppercase">{m.label}</div>
                    </div>
                  ))}
                </div>

                <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-3">Architecture Stack</h4>
                <div className="flex flex-wrap gap-2">
                  {project.stack.map((st, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-white/80">
                      ✓ {st}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center gap-4">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={playClick}
                  className="w-full sm:w-auto flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-display font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all hover:scale-103"
                >
                  <span>Launch Live Prototype</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => { playClick(); onClose(); }}
                  className="w-full sm:w-auto py-4 px-6 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider border border-white/15 transition-all"
                >
                  Close Case
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function PortfolioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const totalWidth = track.scrollWidth - window.innerWidth + 120;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: () => `+=${totalWidth}`,
      pin: true,
      scrub: 1.2,
      onUpdate: (self) => {
        gsap.to(track, {
          x: -self.progress * totalWidth,
          ease: "none",
          duration: 0.1,
        });
      },
    });

    return () => st.kill();
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        id="work"
        className="relative h-screen w-full bg-[#050505] overflow-hidden flex flex-col justify-center border-t border-white/10 select-none"
        data-cursor="drag"
        data-cursor-label="SCROLL HORIZONTAL"
      >
        {/* Top Header HUD */}
        <div className="absolute top-10 inset-x-8 sm:inset-x-16 z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-none">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono uppercase tracking-widest mb-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              [ HORIZONTAL PARALLAX PORTFOLIO ]
            </div>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold text-white">
              Selected Work
            </h2>
          </div>
          <div className="text-xs font-mono text-white/50 tracking-widest uppercase">
            Scroll down to navigate horizontal track →
          </div>
        </div>

        {/* Horizontal Track */}
        <div
          ref={trackRef}
          className="flex items-center gap-10 px-8 sm:px-16 pt-16 will-change-transform z-10"
        >
          {projectsList.map((proj) => (
            <FloatingGlassCard
              key={proj.id}
              project={proj}
              onClick={() => setSelectedProject(proj)}
            />
          ))}

          {/* End of track Call to Action Card */}
          <div className="w-[420px] h-[520px] rounded-3xl bg-gradient-to-tr from-cyan-950/60 to-blue-950/40 border border-cyan-400/50 p-8 flex flex-col justify-center items-center text-center shrink-0 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
            <div className="w-16 h-16 rounded-full bg-cyan-400/20 border border-cyan-400 flex items-center justify-center text-cyan-300 mb-6 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-3xl font-display font-extrabold text-white mb-4">
              Your Project Next?
            </h3>
            <p className="text-sm text-white/65 font-sans mb-8">
              We take on a limited number of clients per quarter to ensure zero compromises on our Apple-grade polish.
            </p>
            <a
              href="#booking"
              className="py-4 px-8 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black font-display font-bold text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(0,240,255,0.6)] transition-all hover:scale-105"
            >
              Configure Website Package →
            </a>
          </div>
        </div>
      </section>

      {/* Modal */}
      <FullscreenProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </>
  );
}

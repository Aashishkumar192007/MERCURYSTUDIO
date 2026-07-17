import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Lightbulb, Compass, Palette, Code2, ShieldCheck, Rocket, TrendingUp } from "lucide-react";
import { useMercuryAudio } from "@/components/mercury-audio";

interface ProcessStage {
  step: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ReactNode;
  deliverables: string[];
}

const processStages: ProcessStage[] = [
  {
    step: "01",
    title: "Idea & Discovery",
    subtitle: "Briefing & Technical Scope",
    desc: "We deconstruct your vision, analyze technical bottlenecks, and establish the exact interactive architectural roadmap.",
    icon: <Lightbulb className="w-6 h-6 text-yellow-400" />,
    deliverables: ["Technical Scope Doc", "Interactive Wireframe Plan", "Competitor Matrix"],
  },
  {
    step: "02",
    title: "Planning & Architecture",
    subtitle: "System Design & Shaders",
    desc: "Our engineers design the GLSL shader system, database schema (Supabase), and edge-routing topology for sub-50ms latency.",
    icon: <Compass className="w-6 h-6 text-cyan-400" />,
    deliverables: ["GLSL Shader Blueprint", "Supabase Schema", "Edge Routing Topology"],
  },
  {
    step: "03",
    title: "Design & 3D Prototyping",
    subtitle: "Apple-Level Polish",
    desc: "We craft custom 3D assets in Blender/Three.js, establish the typography scale, and build high-fidelity interactive prototypes.",
    icon: <Palette className="w-6 h-6 text-purple-400" />,
    deliverables: ["3D GLTF/GLB Models", "Figma Interactive System", "Motion Choreography Map"],
  },
  {
    step: "04",
    title: "Development & Engineering",
    subtitle: "React Three Fiber & Next.js",
    desc: "We write clean TypeScript, integrate GSAP ScrollTrigger physics, and connect live payment pipelines with zero bloat.",
    icon: <Code2 className="w-6 h-6 text-blue-400" />,
    deliverables: ["Next.js App Router Codebase", "GSAP Physics Pipeline", "Stripe Connect Integration"],
  },
  {
    step: "05",
    title: "Testing & Optimization",
    subtitle: "60-120 FPS Audit",
    desc: "Rigorous GPU stress testing across mobile OLED screens and 8K desktop monitors to ensure flawless 100/100 Lighthouse scores.",
    icon: <ShieldCheck className="w-6 h-6 text-emerald-400" />,
    deliverables: ["GPU Frame Profiling", "100/100 Lighthouse Audit", "Cross-Browser QA Report"],
  },
  {
    step: "06",
    title: "Launch & Deployment",
    subtitle: "Zero-Downtime Edge Rollout",
    desc: "We push live to Vercel Edge networks with automated CI/CD pipelines, SSL encryption, and domain propagation verification.",
    icon: <Rocket className="w-6 h-6 text-pink-400" />,
    deliverables: ["Vercel Production Deployment", "Custom SSL Edge Setup", "Analytics Dashboard Handover"],
  },
  {
    step: "07",
    title: "Growth & Scaling",
    subtitle: "Continuous SLA & Optimization",
    desc: "Post-launch, our squad monitors server telemetry, runs programmatic SEO indexing, and iterates based on real user heatmap data.",
    icon: <TrendingUp className="w-6 h-6 text-teal-400" />,
    deliverables: ["24/7 SLA Telemetry", "Programmatic SEO Indexing", "Quarterly UX Retrospective"],
  },
];

function StageNode({ stage, index }: { stage: ProcessStage; index: number }) {
  const { playHover } = useMercuryAudio();
  const isEven = index % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.65, delay: index * 0.1 }}
      onMouseEnter={playHover}
      className={`relative flex flex-col md:flex-row items-center gap-8 md:gap-16 ${
        isEven ? "md:flex-row-reverse" : ""
      } mb-20 last:mb-0 group`}
    >
      {/* Central Glowing Beacon Node */}
      <div className="absolute left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-[#0a0a0f] border-2 border-cyan-400 flex items-center justify-center z-20 shadow-[0_0_25px_rgba(0,240,255,0.7)] group-hover:scale-110 transition-transform">
        <div className="absolute inset-0 rounded-full bg-cyan-400/20 animate-ping opacity-75" />
        <span className="font-display font-extrabold text-sm text-cyan-300">{stage.step}</span>
      </div>

      {/* Card Content Side */}
      <div className={`w-full md:w-[calc(50%-4rem)] ${isEven ? "md:text-right" : "md:text-left"}`}>
        <div className="p-8 rounded-3xl bg-[#0a0a0e] border border-white/10 group-hover:border-cyan-400/50 backdrop-blur-xl shadow-2xl transition-all relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          <div className={`flex items-center gap-3 mb-4 ${isEven ? "md:justify-end" : ""}`}>
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
              {stage.icon}
            </div>
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block">
                [ STAGE {stage.step} • {stage.subtitle} ]
              </span>
              <h3 className="text-2xl font-display font-bold text-white group-hover:text-cyan-300 transition-colors">
                {stage.title}
              </h3>
            </div>
          </div>

          <p className="text-sm text-white/65 font-sans leading-relaxed mb-6">
            {stage.desc}
          </p>

          <div className={`flex flex-wrap gap-2 ${isEven ? "md:justify-end" : ""}`}>
            {stage.deliverables.map((item, idx) => (
              <span
                key={idx}
                className="text-[10px] font-mono uppercase px-3 py-1 rounded-lg bg-white/5 text-white/70 border border-white/10 group-hover:border-cyan-400/30 transition-all"
              >
                ✓ {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Opposite Empty Space spacer for symmetrical layout */}
      <div className="hidden md:block w-[calc(50%-4rem)]" />
    </motion.div>
  );
}

export function ProcessTimelineSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="process" className="py-36 relative z-20 bg-[#050505] border-t border-white/10 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-28">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono uppercase tracking-[0.25em] mb-6">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            [ 7-STAGE ORBITAL PIPELINE ]
          </div>
          <h2 className="text-5xl md:text-7xl font-display font-extrabold text-white mb-6 tracking-tight">
            From Idea to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-blue-500">
              Infinite Orbit.
            </span>
          </h2>
          <p className="text-lg text-white/65 font-sans max-w-2xl mx-auto">
            Our engineering workflow is completely transparent. Watch each phase light up as your digital product is forged with surgical precision.
          </p>
        </div>

        {/* Timeline Container */}
        <div ref={containerRef} className="relative max-w-5xl mx-auto py-12">
          {/* Central Vertical Glowing Line Track */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 bg-white/10 rounded-full overflow-hidden z-0">
            <motion.div
              style={{ height: lineHeight }}
              className="w-full bg-gradient-to-b from-cyan-400 via-blue-500 to-purple-500 shadow-[0_0_20px_#00f0ff]"
            />
          </div>

          {/* Render Stages */}
          {processStages.map((st, i) => (
            <StageNode key={st.step} stage={st} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

import React, { useRef, useEffect } from "react";
import { Link } from "wouter";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Float, ContactShadows, PerspectiveCamera, Box, Plane } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ParticleField } from "@/components/particle-field";
import { TechMarquee } from "@/components/tech-marquee";
import { StatsCounter } from "@/components/stats-counter";
import { WorkShowcase } from "@/components/work-showcase";
import { ArrowRight, Code, Zap, Globe, Shield, Terminal, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

// Detect WebGL support once at module level (avoids re-detection on re-renders)
function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}
const webGLSupported = detectWebGL();

// A simple laptop representation since we might not have a model
function Laptop({ ...props }) {
  return (
    <group {...props}>
      {/* Base */}
      <Box args={[14, 0.5, 10]} position={[0, 0.25, 0]}>
        <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
      </Box>
      {/* Screen/Lid */}
      <group position={[0, 0.5, -4.5]} rotation={[-0.2, 0, 0]}>
        <Box args={[14, 9, 0.5]} position={[0, 4.5, 0]}>
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
        </Box>
        {/* Screen Glow */}
        <Plane args={[13.5, 8.5]} position={[0, 4.5, 0.26]}>
          <meshBasicMaterial color="#00f0ff" toneMapped={false} />
        </Plane>
      </group>
    </group>
  );
}

function Scene() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { size } = useThree();

  useEffect(() => {
    if (!cameraRef.current) return;
    
    // Initial camera pos
    cameraRef.current.position.set(0, 15, 30);
    cameraRef.current.lookAt(0, 5, 0);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero-section",
        start: "top top",
        end: "+=150%",
        scrub: 1,
        pin: true,
      }
    });

    // Zoom into the screen
    tl.to(cameraRef.current.position, {
      x: 0,
      y: 5.5,
      z: -3.5, // Move right up to the screen
      ease: "power2.inOut"
    }, 0);
    
    tl.to(cameraRef.current.rotation, {
      x: 0, // Level out to look directly at the screen
      ease: "power2.inOut"
    }, 0);
    
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault fov={50} />
      
      <color attach="background" args={['#060608']} />
      <ambientLight intensity={0.2} />
      <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={2} color="#00f0ff" />
      <pointLight position={[-10, 10, -10]} intensity={1} color="#0055ff" />

      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.5}>
        <Laptop position={[0, 0, 0]} rotation={[0, 0, 0]} />
      </Float>

      <ContactShadows position={[0, -2, 0]} opacity={0.5} scale={50} blur={2} far={10} />
      <Environment preset="city" />
    </>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative">
      {/* Dot grid overlay */}
      <div className="fixed inset-0 dot-grid pointer-events-none" style={{ zIndex: 0 }} />
      
      {/* Particle field - lower opacity outside hero */}
      <div className="fixed inset-0 opacity-40" style={{ zIndex: -1 }}>
        <ParticleField />
      </div>
      
      <Navbar />

      {/* Hero 3D Section */}
      <section className="hero-section relative h-[100vh] w-full flex items-center justify-center overflow-hidden">
        {/* Animated orb overlays */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/30 blur-[120px] pointer-events-none"
          style={{ zIndex: 1 }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/30 blur-[100px] pointer-events-none"
          style={{ zIndex: 1 }}
        />
        
        <div className="absolute inset-0 z-0">
          {webGLSupported ? (
            <Canvas dpr={[1, 2]}>
              <Scene />
            </Canvas>
          ) : (
            <div className="w-full h-full bg-[#060608] flex items-center justify-center overflow-hidden relative">
              {/* Enhanced particle field for fallback */}
              <div className="absolute inset-0 opacity-100">
                <ParticleField />
              </div>
              {/* CSS-only animated gradient fallback */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(0,240,255,0.07)_0%,transparent_70%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(0,85,255,0.08)_0%,transparent_60%)]" />
              <div className="w-[560px] h-[340px] relative">
                <div className="absolute inset-0 rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-slate-900/60 to-slate-950/80" />
                <div className="absolute inset-[2px] rounded-2xl border border-cyan-500/10 bg-gradient-to-br from-cyan-950/20 to-blue-950/20" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-40 h-1 bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent animate-pulse" />
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Overlay Content */}
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="pointer-events-auto"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-cyan-400 text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              Digital Craftsmanship
            </div>
            <h1 className="text-6xl md:text-8xl font-display font-bold tracking-tighter text-white mb-6 drop-shadow-2xl">
              Precision <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">Engineering.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 drop-shadow-md">
              We build premium web applications for ambitious businesses. Uncompromising performance, stunning aesthetics, and elite execution.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a 
                href="https://forms.gle/placeholder" 
                target="_blank" 
                rel="noreferrer"
                className="h-12 px-8 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold shadow-[0_0_30px_rgba(0,240,255,0.3)] hover:shadow-[0_0_40px_rgba(0,240,255,0.5)] transition-all hover:-translate-y-1 gap-2 group"
              >
                Start a Project <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
              <Link href="/track" className="h-12 px-8 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white font-medium backdrop-blur-sm transition-all border border-white/10">
                Track Order
              </Link>
            </div>
          </motion.div>
          
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce flex flex-col items-center opacity-50">
            <span className="text-xs tracking-widest uppercase mb-2">Scroll to enter</span>
            <div className="w-[1px] h-10 bg-gradient-to-b from-white to-transparent" />
          </div>
        </div>
      </section>

      {/* Tech Marquee */}
      <TechMarquee />

      {/* Services Section */}
      <section id="services" className="py-32 relative z-20 bg-background border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="mb-16 md:mb-24">
            <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">Our Expertise</h2>
            <p className="text-white/50 max-w-xl text-lg">We don't do everything. We do web development, and we do it with absolute precision.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Code className="w-8 h-8 text-cyan-400" />,
                title: "Web Applications",
                desc: "Full-stack React, Next.js, and Vite applications tailored to your complex business logic."
              },
              {
                icon: <Zap className="w-8 h-8 text-blue-500" />,
                title: "High-Performance Sites",
                desc: "Lightning fast marketing sites engineered to convert and rank at the top of search."
              },
              {
                icon: <Terminal className="w-8 h-8 text-indigo-400" />,
                title: "Custom Systems",
                desc: "Bespoke CRMs, internal tools, and dashboards that your team will actually want to use."
              }
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative p-8 rounded-2xl bg-[#0f0f12] border border-white/5 hover:border-cyan-500/30 transition-all hover:-translate-y-2 overflow-hidden"
              >
                {/* Glowing top border */}
                <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Background gradient shift on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/0 to-blue-950/0 group-hover:from-cyan-950/10 group-hover:to-blue-950/10 transition-all duration-500" />
                
                <div className="relative">
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform relative">
                    <div className="absolute inset-0 rounded-xl bg-cyan-500/0 group-hover:bg-cyan-500/20 blur-xl animate-glow-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
                    {s.icon}
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-3">{s.title}</h3>
                  <p className="text-white/50 leading-relaxed">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <StatsCounter />

      {/* Work Showcase */}
      <WorkShowcase />

      {/* Process Section */}
      <section className="py-32 relative z-20 bg-[#0a0a0c] border-t border-white/5">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-6">How It Works</h2>
            <p className="text-white/50 text-lg">A transparent, streamlined process from brief to deployment.</p>
          </div>

          <div className="max-w-4xl mx-auto">
            {[
              { step: "01", title: "Discovery & Scope", desc: "You submit your brief via our portal. We analyze your requirements, establish technical constraints, and define the exact scope." },
              { step: "02", title: "Engineering", desc: "You receive an Order ID to track progress live. Our team executes the build using modern stacks, maintaining strict quality control." },
              { step: "03", title: "Deployment", desc: "Rigorous testing, final revisions, and a seamless launch to your domain. We hand over the keys and documentation." }
            ].map((p, i) => (
              <div key={i} className="flex flex-col md:flex-row gap-6 md:gap-12 items-start mb-12 last:mb-0">
                <div className="text-5xl md:text-7xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white/20 to-transparent shrink-0">
                  {p.step}
                </div>
                <div className="pt-2 md:pt-4">
                  <h3 className="text-2xl font-display font-semibold mb-3 text-white">{p.title}</h3>
                  <p className="text-white/50 text-lg leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative z-20 overflow-hidden border-t border-white/5">
        {/* Animated orb overlays */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-cyan-500/20 blur-[100px] pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-0 left-1/3 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none"
        />
        
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-cyan-900/10 pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-display font-bold tracking-tight mb-8">
            Ready to{" "}
            <span 
              className="inline-block bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 bg-[length:200%_auto]"
              style={{ animation: "shimmer 3s linear infinite" }}
            >
              build?
            </span>
          </h2>
          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
            Stop compromising on your digital presence. Partner with Mercury to build software that scales with your ambition.
          </p>
          
          <a 
            href="https://forms.gle/placeholder" 
            target="_blank" 
            rel="noreferrer"
            className="h-14 px-10 inline-flex items-center justify-center rounded-full bg-white text-black hover:bg-gray-200 font-semibold text-lg transition-transform hover:-translate-y-1 mb-8"
          >
            Start a Project
          </a>

          {/* Social proof items */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-white/50">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Trusted by founders
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              NDA available
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              2-week kickoff
            </div>
          </div>

          {/* Animated dash line */}
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="mt-16 max-w-md mx-auto h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent origin-center"
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}

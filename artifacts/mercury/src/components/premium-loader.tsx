import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMercuryAudio } from "@/components/mercury-audio";
import { isLowEndDevice } from "@/lib/performance";

export function PremiumLoader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [forgingStage, setForgingStage] = useState<"gathering" | "forging" | "complete">("gathering");
  const { playSuccess } = useMercuryAudio();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 6) + 2;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        setForgingStage("complete");
        playSuccess();
        clearInterval(interval);
        setTimeout(() => {
          onComplete();
        }, 1200);
      } else {
        setProgress(current);
        if (current > 55 && forgingStage === "gathering") {
          setForgingStage("forging");
        }
      }
    }, 45);

    return () => clearInterval(interval);
  }, [forgingStage, onComplete, playSuccess]);

  // Particle forge canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLowEnd = isLowEndDevice();

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      targetX: number;
      targetY: number;
      size: number;
      alpha: number;
      color: string;
    }

    const particles: Particle[] = [];
    const count = isLowEnd ? 40 : 150;
    const colors = ["#00f0ff", "#0088ff", "#ffffff", "#8844ff", "#00ffcc"];

    // Target positions forming roughly around center text area
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * Math.max(width, height) * 0.7 + 200;
      const targetDist = (Math.random() - 0.5) * 320;
      const targetAngle = Math.random() * Math.PI * 2;

      particles.push({
        x: width / 2 + Math.cos(angle) * dist,
        y: height / 2 + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        targetX: width / 2 + Math.cos(targetAngle) * Math.min(Math.abs(targetDist), 280),
        targetY: height / 2 + (Math.random() - 0.5) * 80,
        size: Math.random() * 2.2 + 0.8,
        alpha: Math.random() * 0.8 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let lastFrameTime = 0;
    const targetInterval = isLowEnd ? 1000 / 30 : 0;

    const render = (timestamp: number) => {
      animId = requestAnimationFrame(render);

      if (targetInterval > 0 && timestamp - lastFrameTime < targetInterval) {
        return;
      }
      lastFrameTime = timestamp;

      ctx.fillStyle = "rgba(5, 5, 5, 0.22)";
      ctx.fillRect(0, 0, width, height);

      particles.forEach((p) => {
        // Pull particles toward their forge coordinates
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 25) {
          p.vx = p.vx * 0.94 + dx * 0.008;
          p.vy = p.vy * 0.94 + dy * 0.008;
        } else {
          p.vx *= 0.88;
          p.vy *= 0.88;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        if (!isLowEnd) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
        }
        ctx.fill();
        if (!isLowEnd) ctx.shadowBlur = 0;
      });

      // Connect nearby particles in forging stage
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 0.6;
      const maxDistSq = isLowEnd ? 1600 : 2304; // 40px vs 48px
      const maxDist = isLowEnd ? 40 : 48;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = particles[i].color;
            ctx.stroke();
          }
        }
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.05, filter: "blur(12px)" }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        className="fixed inset-0 z-[99999] bg-[#050505] flex flex-col items-center justify-center overflow-hidden pointer-events-auto"
      >
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none opacity-85" />

        {/* Ambient lighting bloom behind logo */}
        <div className="absolute w-[450px] h-[450px] rounded-full bg-cyan-500/20 blur-[130px] pointer-events-none animate-pulse" />
        <div className="absolute w-[350px] h-[350px] rounded-full bg-blue-600/15 blur-[100px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center px-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-300 to-blue-600 flex items-center justify-center text-black mb-6 shadow-[0_0_40px_rgba(0,240,255,0.7)]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-8 h-8">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-widest text-white uppercase drop-shadow-[0_0_25px_rgba(0,240,255,0.6)]">
            MERCURY
          </h1>

          <p className="mt-2 text-xs md:text-sm font-mono tracking-[0.35em] text-cyan-300/80 uppercase">
            From Idea to Website.
          </p>

          <div className="mt-12 w-64 md:w-80 h-1 rounded-full bg-white/10 overflow-hidden relative border border-white/5">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 shadow-[0_0_15px_#00f0ff]"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between w-64 md:w-80 text-[10px] font-mono text-white/50 tracking-wider">
            <span>FORGING 3D ENGINE...</span>
            <span className="text-cyan-400 font-bold">{progress}%</span>
          </div>
        </div>

        <div className="absolute bottom-8 left-0 right-0 text-center text-[10px] font-mono text-white/30 uppercase tracking-[0.25em]">
          Apple-Level Interactive 3D Microsite • AAA 120 FPS
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

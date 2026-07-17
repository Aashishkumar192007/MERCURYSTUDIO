import React, { useRef, useEffect } from "react";

import { isLowEndDevice, getParticleScale } from "@/lib/performance";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLowEnd = isLowEndDevice();

    // Set canvas size cleanly without triggering mobile address bar resize jank
    let currentW = window.innerWidth;
    let currentH = window.innerHeight;
    canvas.width = currentW;
    canvas.height = currentH;

    const resize = () => {
      if (!canvas) return;
      const newW = window.innerWidth;
      const newH = window.innerHeight;
      // If width hasn't changed and height change is small (<120px address bar toggle), skip full reset
      if (Math.abs(newW - currentW) < 5 && Math.abs(newH - currentH) < 120) return;
      currentW = canvas.width = newW;
      currentH = canvas.height = newH;
    };
    window.addEventListener("resize", resize);

    // Initialize adaptive particle count based on hardware capabilities
    const particleCount = getParticleScale(120);
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * (isLowEnd ? 0.2 : 0.3),
      vy: (Math.random() - 0.5) * (isLowEnd ? 0.2 : 0.3),
    }));

    // Track mouse
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove);

    let lastFrameTime = 0;
    const targetInterval = isLowEnd ? 1000 / 30 : 0; // Throttle to 30 FPS on low-end devices

    // Animation loop
    const animate = (timestamp: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (targetInterval > 0 && timestamp - lastFrameTime < targetInterval) {
        return;
      }
      lastFrameTime = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      // Update and draw particles
      particles.forEach((p) => {
        // Drift
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Mouse attraction
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const distSqToMouse = dx * dx + dy * dy;
        if (distSqToMouse < 40000) { // 200 squared
          const dist = Math.sqrt(distSqToMouse);
          const force = (200 - dist) / 200;
          p.x += (dx / dist) * force * 0.5;
          p.y += (dy / dist) * force * 0.5;
        }

        // Draw particle
        const brightness = Math.max(0.15, Math.min(0.5, 1 - Math.sqrt(distSqToMouse) / 300));
        
        ctx.fillStyle = `rgba(0, 240, 255, ${brightness})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isLowEnd ? 1.2 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connections (skip on very low end hardware or limit distance checks)
      const maxConnectDistSq = isLowEnd ? 10000 : 22500; // 100px on mobile vs 150px on desktop
      const maxConnectDist = isLowEnd ? 100 : 150;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxConnectDistSq) {
            const dist = Math.sqrt(distSq);
            const opacity = (1 - dist / maxConnectDist) * 0.25;
            ctx.strokeStyle = `rgba(0, 85, 255, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1 }}
    />
  );
}

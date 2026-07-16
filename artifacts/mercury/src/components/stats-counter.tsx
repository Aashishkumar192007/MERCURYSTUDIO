import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

interface StatProps {
  value: string;
  label: string;
  delay: number;
}

function StatItem({ value, label, delay }: StatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  
  const numericValue = parseInt(value.replace(/[^0-9]/g, ""));
  const suffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    if (!isInView) return;
    
    let start = 0;
    const duration = 1500;
    const increment = numericValue / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericValue) {
        setCount(numericValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [isInView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className="text-center"
    >
      <div className="text-5xl md:text-6xl font-display font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-br from-cyan-400 via-blue-500 to-cyan-300">
        {count}
        {suffix}
      </div>
      <div className="text-white/50 text-sm font-medium tracking-wide">{label}</div>
    </motion.div>
  );
}

export function StatsCounter() {
  return (
    <section className="py-32 relative z-20 bg-[#060608] border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="relative max-w-5xl mx-auto">
          {/* Gradient borders */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
          
          <div className="py-16 grid grid-cols-2 md:grid-cols-4 gap-12">
            <StatItem value="50+" label="Projects Delivered" delay={0} />
            <StatItem value="100%" label="On-Time Rate" delay={0.1} />
            <StatItem value="4.9★" label="Client Rating" delay={0.2} />
            <StatItem value="3x" label="Avg. Traffic Growth" delay={0.3} />
          </div>
        </div>
      </div>
    </section>
  );
}

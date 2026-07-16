import React from "react";

const techs = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "PostgreSQL",
  "Tailwind CSS",
  "Framer Motion",
  "Three.js",
  "Stripe",
  "Vercel",
  "AWS",
  "Figma",
  "GraphQL",
  "Prisma",
  "Redis",
];

export function TechMarquee() {
  return (
    <div className="py-12 border-t border-b border-white/5 bg-[#0a0a0c] overflow-hidden">
      {/* First row - scroll left */}
      <div className="flex gap-6 mb-6 animate-marquee-scroll">
        {[...techs, ...techs].map((tech, i) => (
          <div
            key={`row1-${i}`}
            className="flex-shrink-0 px-6 py-2 rounded-full border border-white/10 bg-white/5 text-white/70 text-sm font-medium whitespace-nowrap"
          >
            {tech}
          </div>
        ))}
      </div>

      {/* Second row - scroll right */}
      <div className="flex gap-6 animate-marquee-scroll-reverse">
        {[...techs, ...techs].map((tech, i) => (
          <div
            key={`row2-${i}`}
            className="flex-shrink-0 px-6 py-2 rounded-full border border-white/10 bg-white/5 text-white/70 text-sm font-medium whitespace-nowrap"
          >
            {tech}
          </div>
        ))}
      </div>
    </div>
  );
}

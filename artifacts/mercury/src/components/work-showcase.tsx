import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ecommerceImg from "@assets/generated_images/project-ecommerce.jpg";
import analyticsImg from "@assets/generated_images/project-analytics.jpg";
import portfolioImg from "@assets/generated_images/project-portfolio.jpg";

const projects = [
  {
    image: ecommerceImg,
    type: "E-Commerce Platform",
    client: "Luxe Retail Co.",
    description: "Premium product catalog with real-time inventory",
  },
  {
    image: analyticsImg,
    type: "SaaS Analytics",
    client: "DataFlow Systems",
    description: "Real-time data visualization and reporting",
  },
  {
    image: portfolioImg,
    type: "Portfolio Site",
    client: "Emma Chen Studio",
    description: "Minimalist photography showcase",
  },
];

export function WorkShowcase() {
  return (
    <section id="work" className="py-32 relative z-20 bg-[#0a0a0c] border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="mb-16 md:mb-24">
          <h2 className="text-4xl md:text-5xl font-display font-bold tracking-tight mb-4">
            Selected Work
          </h2>
          <p className="text-white/50 max-w-xl text-lg">
            Recent projects that showcase our technical depth and design precision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projects.map((project, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="group relative rounded-2xl overflow-hidden aspect-[16/10] cursor-pointer"
            >
              {/* Image */}
              <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-103">
                <img
                  src={project.image}
                  alt={project.type}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="text-cyan-400 text-sm font-medium mb-2">{project.type}</div>
                <h3 className="text-xl font-display font-semibold mb-2">{project.client}</h3>
                <p className="text-white/60 text-sm mb-4">{project.description}</p>

                {/* Hover button */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="inline-flex items-center gap-2 text-sm font-medium text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10 transition-colors">
                    View Case Study <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Top border glow */}
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, ArrowRight, Eye } from "lucide-react";

export default function AmbienceShowcase() {
  const spaces = [
    {
      title: "Night Glow & Patio Terrace",
      desc: "Warm glowing neon sign, twinkling fairy lights, and open-air seating for late evening memories.",
      image: "/images/night-exterior.png",
      tag: "Exterior & Terrace",
      cols: "md:col-span-8",
    },
    {
      title: "The Botanical Canopy",
      desc: "Romantic shaded garden patio immersed in greenery.",
      image: "/images/outdoor-canopy.png",
      tag: "Outdoor Garden",
      cols: "md:col-span-4",
    },
    {
      title: "Nordic Minimalist Lounge",
      desc: "Warm cane seating, earth plaster walls, and intimate pendant lights.",
      image: "/images/interior-seating.png",
      tag: "Indoor Sanctuary",
      cols: "md:col-span-4",
    },
    {
      title: "Artisanal Pastry Counter",
      desc: "Freshly baked morning croissants, cheesecakes, and tarts behind crystal glass.",
      image: "/images/pastry-counter.png",
      tag: "Bakery & Desserts",
      cols: "md:col-span-4",
    },
    {
      title: "Architectural Niche Wall",
      desc: "Handcrafted sculptural niches with cozy mood lighting.",
      image: "/images/interior-niche.png",
      tag: "Aesthetic Corners",
      cols: "md:col-span-4",
    },
  ];

  return (
    <section className="py-24 bg-[#130a06] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#D4A373]">
                Atmosphere & Spaces
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
              Step Inside Liebe Cafe
            </h2>
            <p className="text-zinc-400 text-sm max-w-xl">
              An architectural retreat designed for unhurried conversations, deep work, romantic
              dates, and joyful group dinners.
            </p>
          </div>

          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4A373] hover:text-[#E7C7A4] transition-colors group"
          >
            <span>Explore Complete Gallery</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {spaces.map((space, i) => (
            <div
              key={i}
              className={`${space.cols} relative rounded-2xl overflow-hidden group min-h-[300px] border border-zinc-800/80 bg-zinc-950 flex flex-col justify-end p-6`}
            >
              <img
                src={space.image}
                alt={space.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

              <div className="relative z-10 space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-[#130a06]/80 text-[#D4A373] border border-[#D4A373]/30 backdrop-blur-md">
                  {space.tag}
                </span>
                <h3 className="text-xl font-serif font-bold text-white group-hover:text-[#D4A373] transition-colors">
                  {space.title}
                </h3>
                <p className="text-xs text-zinc-300 line-clamp-2 max-w-lg">
                  {space.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

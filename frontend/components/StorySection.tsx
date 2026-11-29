"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Coffee, Heart, Award, MapPin } from "lucide-react";

export default function StorySection() {
  return (
    <section id="story" className="py-24 bg-[#130a06] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Image composition */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden border border-[#D4A373]/25 shadow-2xl aspect-[4/3]">
              <img
                src="/images/front.png"
                alt="Liebe Cafe Facade"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            </div>

            {/* Overlapping badge card */}
            <div className="absolute -bottom-6 -right-4 sm:right-6 p-5 rounded-2xl bg-[#241610]/95 border border-[#D4A373]/40 shadow-2xl backdrop-blur-md max-w-xs space-y-2">
              <div className="flex items-center gap-2 text-[#D4A373]">
                <Heart className="w-5 h-5 fill-current" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider">
                  Born from Love
                </span>
              </div>
              <p className="text-xs text-zinc-300">
                "Liebe" translates to love in German. We brew each cup with patience, care, and
                uncompromising devotion to the craft.
              </p>
            </div>
          </div>

          {/* Narrative text */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/30">
              <Coffee className="w-3.5 h-3.5 text-[#D4A373]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#D4A373]">
                Our Philosophy
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
              A Symphony of Flavor, Space, and Hospitality
            </h2>

            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
              Founded with the vision to create a calm sanctuary amidst the rush of modern life,
              The Liebe Cafe is where coffee culture meets thoughtful design. From the texture of our
              woven cane chairs to the warmth of our lighting and the curated rhythm of our acoustic
              playlists, every detail is engineered to make you feel at home.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="border-l-2 border-[#D4A373] pl-4 space-y-1">
                <span className="text-2xl font-mono font-bold text-[#D4A373]">100%</span>
                <h4 className="text-sm font-semibold text-white">Ethically Sourced</h4>
                <p className="text-xs text-zinc-400">Direct trade relationships with family estates.</p>
              </div>

              <div className="border-l-2 border-[#D4A373] pl-4 space-y-1">
                <span className="text-2xl font-mono font-bold text-[#D4A373]">65°C</span>
                <h4 className="text-sm font-semibold text-white">Ideal Pour Temp</h4>
                <p className="text-xs text-zinc-400">Ensuring optimum milk sweetness and crema aroma.</p>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
              <Link
                href="/reserve"
                className="px-6 py-3 rounded-full text-xs font-bold text-[#130a06] bg-[#D4A373] hover:bg-[#E7C7A4] transition-colors"
              >
                Experience Liebe Cafe Today
              </Link>
              <Link
                href="/gallery"
                className="px-5 py-3 rounded-full text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors"
              >
                Tour the Spaces
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { Sparkles, Calendar, Coffee, CheckCircle2 } from "lucide-react";

interface StepData {
  num: string;
  video: string;
  tag: string;
  title: string;
  highlight: string;
  description: string;
  points: string[];
  specs: { label: string; value: string }[];
}

const STEPS: StepData[] = [
  {
    num: "01",
    video: "/videos/landing1.mp4",
    tag: "FIRST SEQUENCE • BEAN SOURCING & MICRON GRIND",
    title: "Where Every Note Begins",
    highlight: "Single-Estate Arabica • Hand Sorted & Calibrated",
    description:
      "Witness the opening act of coffee craft. Single-origin Arabica cherries grown at 1,400 meters altitude are shade-dried and gently roasted. Each bean splits with distinct acoustic resonance, releasing aromatic oils before sliding into our precision burr grinders for micro-uniformity.",
    points: [
      "100% Estate Single-Origin Arabica",
      "Calibrated burr grind down to 240 microns",
      "Roasted in micro-batches every Tuesday & Friday",
    ],
    specs: [
      { label: "Altitude", value: "1,450 MASL" },
      { label: "Roast Profile", value: "Medium-City" },
      { label: "Primary Notes", value: "Dark Cocoa, Hazelnut" },
    ],
  },
  {
    num: "02",
    video: "/videos/landing2.mp4",
    tag: "SECOND SEQUENCE • THE VELVET SWIRL",
    title: "Make Time Taste Better",
    highlight: "Micro-Textured Milk Meets Golden Espresso Crema",
    description:
      "The signature Liebe pour. Freshly pulled 9-bar espresso meets farm-fresh milk steamed to exact microfoam consistency. As the two liquids collide, the golden crema lifts and creates a velvety, silken texture that lingers on your palate with sweet caramel richness.",
    points: [
      "Poured at precise 65°C drinking temperature",
      "Dense, bubble-free silk foam for acoustic tactile sip",
      "Natural milk sweetness without refined sugars",
    ],
    specs: [
      { label: "Pressure", value: "9.2 Bar Extraction" },
      { label: "Milk Texture", value: "Silky Microfoam" },
      { label: "Tasting Finish", value: "Toffee & Honey Cream" },
    ],
  },
  {
    num: "03",
    video: "/videos/landing3.mp4",
    tag: "THIRD SEQUENCE • THE GENTLE BLOOM",
    title: "The Patience of Slow Pouring",
    highlight: "Manual Hand-Brew • 45-Second Degassing Bloom",
    description:
      "Coffee as mindful meditation. Hot water from a Japanese gooseneck kettle falls in concentric spirals onto freshly ground coffee. The grounds expand and swell in the bloom phase, releasing trapped carbon dioxide to unlock delicate floral aromatics and clean, tea-like clarity.",
    points: [
      "93°C spring water poured in measured spirals",
      "Ceramic V60 dripper retaining optimal thermal stability",
      "Exquisite balance of bright citrus and floral jasmine",
    ],
    specs: [
      { label: "Brew Ratio", value: "1:15 Precision" },
      { label: "Extraction Time", value: "3m 20s" },
      { label: "Aroma Profile", value: "Jasmine, Stone Fruit" },
    ],
  },
];

export default function SequenceWalkthrough() {
  return (
    <section id="sequence-walkthrough" className="py-24 bg-[#130a06] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[#D4A373]">
              The Craft Behind Liebe
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight">
            The Three Sequences of Flavor
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Follow the journey from cherry to cup. Every step is executed with exacting precision,
            giving you a cafe experience you won't forget.
          </p>
        </div>

        {/* Chronological Step-by-Step Sections */}
        <div className="space-y-24">
          {STEPS.map((step, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={step.num}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
                  isReversed ? "lg:flex-row-reverse" : ""
                }`}
              >
                {/* Video Column (Sequence Video) */}
                <div
                  className={`lg:col-span-7 ${
                    isReversed ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#D4A373]/20 bg-black aspect-video group">
                    <video
                      src={step.video}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

                    <div className="absolute top-4 left-4 z-10">
                      <span className="px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#130a06]/80 text-[#D4A373] border border-[#D4A373]/30 backdrop-blur-md">
                        SEQUENCE {step.num}
                      </span>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-xs text-zinc-300">
                      <span className="font-serif tracking-wider">{step.highlight}</span>
                      <span className="font-mono text-[#D4A373]">LIEBE CRAFT</span>
                    </div>
                  </div>
                </div>

                {/* Content Column */}
                <div
                  className={`lg:col-span-5 space-y-6 ${
                    isReversed ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="space-y-2">
                    <span className="text-xs font-mono tracking-widest text-[#D4A373] uppercase font-semibold">
                      {step.tag}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                      {step.title}
                    </h3>
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Bullet Highlights */}
                  <div className="space-y-2.5">
                    {step.points.map((pt, i) => (
                      <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-zinc-300">
                        <CheckCircle2 className="w-4 h-4 text-[#D4A373] shrink-0" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>

                  {/* Micro Specs */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800">
                    {step.specs.map((spec, i) => (
                      <div key={i} className="bg-[#1c1511] p-2.5 rounded-lg border border-zinc-800/80">
                        <div className="text-[10px] text-zinc-400 font-mono uppercase">
                          {spec.label}
                        </div>
                        <div className="text-xs font-semibold text-[#D4A373] mt-0.5 truncate">
                          {spec.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <Link
                      href="/reserve"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-[#130a06] bg-[#D4A373] hover:bg-[#E7C7A4] transition-colors"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Reserve Your Seat (₹100)</span>
                    </Link>
                    <Link
                      href="/menu"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors"
                    >
                      <Coffee className="w-3.5 h-3.5 text-[#D4A373]" />
                      <span>Taste This Brew</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

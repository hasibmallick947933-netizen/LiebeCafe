"use client";

import React, { useState } from "react";
import Link from "next/link";
import { INITIAL_MENU_ITEMS, MENU_CATEGORIES, MenuItem } from "../data/menuData";
import { Sparkles, ArrowRight, Flame } from "lucide-react";

export default function MenuPreview() {
  const [selectedCategory, setSelectedCategory] = useState<string>("Specialty Coffee");

  const categories = [
    "Specialty Coffee",
    "Cold Brew & Iced",
    "Appetizers & Bites",
    "Burgers & Sandwiches",
    "Desserts & Bakery",
  ];

  const filteredItems = INITIAL_MENU_ITEMS.filter(
    (item) => item.category === selectedCategory
  ).slice(0, 4);

  return (
    <section className="py-24 bg-[#180e0a] text-white border-t border-[#D4A373]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#D4A373]">
                Culinary & Brew Creations
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white">
              Curated Menu Highlights
            </h2>
            <p className="text-zinc-400 text-sm max-w-xl">
              From artisanal single-origin brews and Japanese matcha to hand-stretched pizzas,
              crispy brioche burgers, and flaky Viennoiseries.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D4A373] hover:text-[#E7C7A4] transition-colors group"
          >
            <span>View Full Menu & Pricing</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                selectedCategory === cat
                  ? "bg-[#D4A373] text-[#130a06] shadow-lg shadow-[#D4A373]/20 font-semibold"
                  : "bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-[#20130d]/80 border border-[#D4A373]/15 hover:border-[#D4A373]/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border text-[9px] font-bold ${
                        item.isVeg
                          ? "border-emerald-500 text-emerald-500"
                          : "border-red-500 text-red-500"
                      }`}
                      title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                    >
                      ●
                    </span>
                    <h3 className="text-lg font-serif font-bold text-white group-hover:text-[#D4A373] transition-colors">
                      {item.name}
                    </h3>
                  </div>
                  <span className="text-lg font-mono font-bold text-[#D4A373]">
                    ₹{item.price}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed pr-6">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-800/60">
                <span className="text-[11px] font-mono text-zinc-400 uppercase">
                  {item.category}
                </span>
                {item.isPopular && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#D4A373] font-medium bg-[#D4A373]/10 px-2.5 py-0.5 rounded-full border border-[#D4A373]/30">
                    <Flame className="w-3 h-3 text-amber-500" />
                    Guest Favorite
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 text-center">
          <Link
            href="/reserve"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full text-sm font-semibold text-[#130a06] bg-gradient-to-r from-[#D4A373] via-[#E7C7A4] to-[#B8824A] hover:brightness-110 shadow-xl shadow-[#D4A373]/20 transition-all"
          >
            <span>Book a Table (₹100 Deposit) to Taste Our Offerings</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

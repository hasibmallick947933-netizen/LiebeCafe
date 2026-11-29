"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReservationService } from "@/services/reservationStore";
import { MenuItem, MENU_CATEGORIES } from "@/data/menuData";
import { Search, Flame, ArrowRight, BookOpen, X } from "lucide-react";

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [selectedMenuCard, setSelectedMenuCard] = useState<string | null>(null);

  useEffect(() => {
    setMenuItems(ReservationService.getMenu());
    ReservationService.fetchMenuAsync().then(setMenuItems);
    const handleUpdate = () => setMenuItems(ReservationService.getMenu());
    window.addEventListener("menu-updated", handleUpdate);
    return () => window.removeEventListener("menu-updated", handleUpdate);
  }, []);

  const filtered = menuItems.filter((item) => {
    const matchCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchVeg =
      vegFilter === "all" ||
      (vegFilter === "veg" && item.isVeg) ||
      (vegFilter === "non-veg" && !item.isVeg);
    return matchCat && matchSearch && matchVeg;
  });

  const printedCards = [
    { title: "Beverages", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943656/liebe_cafe/menu/menu-card-1.png" },
    { title: "Cold Brews", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943660/liebe_cafe/menu/menu-card-2.png" },
    { title: "Starters", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943665/liebe_cafe/menu/menu-card-3.png" },
    { title: "Burgers", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943672/liebe_cafe/menu/menu-card-4.png" },
    { title: "Pizza & Pasta", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943678/liebe_cafe/menu/menu-card-5.png" },
    { title: "Desserts", file: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943682/liebe_cafe/menu/menu-card-6.png" },
  ];

  return (
    <div className="bg-[#F0EBE3] text-[#1A1A1A] min-h-screen">
      <Navbar />
      <div className="pt-24 sm:pt-28 pb-16 sm:pb-20 max-w-6xl mx-auto px-4 sm:px-10">
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-espresso-muted mb-2">
            Handcrafted Offerings
          </p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-espresso mb-3">
            The Menu
          </h1>
          <p className="text-[14px] font-body text-espresso-muted leading-relaxed">
            Single-origin brews, hand-stretched pizzas, and flaky Viennoiseries.
          </p>

          <div className="flex items-center gap-3 mt-5">
            <Link
              href="/reserve"
              className="px-5 py-2.5 rounded-full text-[12px] font-body font-semibold text-cream bg-espresso hover:bg-espresso-light transition-colors"
            >
              Book Table (₹100)
            </Link>
            <button
              onClick={() => setSelectedMenuCard(printedCards[0].file)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[12px] font-body font-medium text-espresso-muted border border-espresso/15 hover:border-espresso/30 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Printed Menu</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-espresso-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search coffee, burger, pasta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream-dark/60 border border-espresso/8 text-[13px] font-body text-espresso placeholder-espresso-soft focus:outline-none focus:border-espresso/25"
              />
            </div>
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-cream-dark/60 border border-espresso/8">
              {(["all", "veg", "non-veg"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setVegFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-body font-medium transition-colors ${
                    vegFilter === f
                      ? f === "veg"
                        ? "bg-emerald-600 text-white"
                        : f === "non-veg"
                        ? "bg-red-600 text-white"
                        : "bg-espresso text-cream"
                      : "text-espresso-muted hover:text-espresso"
                  }`}
                >
                  {f === "all" ? "All" : f === "veg" ? "● Veg" : "● Non-Veg"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-[12px] font-body font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-espresso text-cream"
                    : "bg-cream-dark/60 text-espresso-muted hover:text-espresso border border-espresso/8"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <p className="text-[11px] font-mono text-espresso-soft mb-4">
          {filtered.length} items • Prices in ₹
        </p>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-cream-light border border-espresso/8 hover:border-espresso/20 transition-all group"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-sm border text-[8px] flex items-center justify-center font-bold ${
                      item.isVeg ? "border-emerald-500 text-emerald-500" : "border-red-500 text-red-500"
                    }`}
                  >
                    ●
                  </span>
                  <h3 className="text-[15px] font-display font-bold text-espresso group-hover:text-gold-dark transition-colors">
                    {item.name}
                  </h3>
                </div>
                <span className="text-[15px] font-mono font-bold text-gold-dark shrink-0">
                  ₹{item.price}
                </span>
              </div>
              <p className="text-[12px] font-body text-espresso-muted leading-relaxed mb-3">
                {item.description}
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-espresso/8">
                <span className="text-[10px] font-mono uppercase tracking-wider text-espresso-soft">
                  {item.category}
                </span>
                {item.isPopular && (
                  <span className="flex items-center gap-1 text-[10px] font-body font-medium text-gold-dark">
                    <Flame className="w-3 h-3" />
                    Popular
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <Link
            href="/reserve"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[13px] font-body font-semibold text-cream bg-espresso hover:bg-espresso-light transition-colors"
          >
            Reserve Your Table (₹100 Deposit)
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <Footer />

      {/* Menu Card Modal */}
      {selectedMenuCard && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-3xl w-full bg-cream-light rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-espresso/10">
              <h3 className="text-[14px] font-display font-bold text-espresso">Printed Menu</h3>
              <button onClick={() => setSelectedMenuCard(null)} className="p-1 text-espresso-muted hover:text-espresso">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto border-b border-espresso/8">
              {printedCards.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedMenuCard(c.file)}
                  className={`px-3 py-1 rounded text-[11px] font-body whitespace-nowrap ${
                    selectedMenuCard === c.file ? "bg-espresso text-cream" : "text-espresso-muted hover:text-espresso"
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </div>
            <div className="overflow-auto p-4 flex items-center justify-center bg-cream-dark flex-1">
              <img src={selectedMenuCard} alt="Menu" className="max-h-[65vh] w-auto rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

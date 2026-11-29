"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ReservationService } from "@/services/reservationStore";
import { GalleryItem } from "@/data/galleryData";
import { Play, X, Image as ImageIcon, Film } from "lucide-react";

const CATEGORIES = ["All", "Coffee Craft", "Interior", "Exterior", "Ambience", "Bakery"] as const;

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [cat, setCat] = useState("All");
  const [active, setActive] = useState<GalleryItem | null>(null);

  useEffect(() => {
    setItems(ReservationService.getGallery());
    ReservationService.fetchGalleryAsync().then(setItems);
    const h = () => setItems(ReservationService.getGallery());
    window.addEventListener("gallery-updated", h);
    return () => window.removeEventListener("gallery-updated", h);
  }, []);

  const filtered = items.filter(i => cat === "All" || i.category === cat);

  return (
    <div className="bg-[#F0EBE3] text-[#1A1A1A] min-h-screen">
      <Navbar />
      <div className="pt-24 sm:pt-28 pb-16 sm:pb-20 max-w-6xl mx-auto px-4 sm:px-10">
        <div className="mb-12 max-w-2xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-espresso-muted mb-2">Visual Atmosphere</p>
          <h1 className="text-4xl sm:text-5xl font-display font-bold text-espresso mb-3">The Gallery</h1>
          <p className="text-[14px] font-body text-espresso-muted leading-relaxed">
            Warm tones, slow craftsmanship, and architectural details.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-[12px] font-body font-medium whitespace-nowrap transition-all ${
                cat === c ? "bg-espresso text-cream" : "bg-cream-dark/60 text-espresso-muted border border-espresso/8"
              }`}
            >{c}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(item => (
            <div key={item.id} onClick={() => setActive(item)}
              className="group relative rounded-2xl overflow-hidden bg-cream-dark border border-espresso/8 hover:border-espresso/20 cursor-pointer aspect-[4/3] transition-all"
            >
              {item.type === "video" ? (
                <div className="relative w-full h-full">
                  <video src={item.url} muted loop playsInline className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                    <div className="w-11 h-11 rounded-full bg-white/90 text-espresso flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative w-full h-full">
                  <img src={item.url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                </div>
              )}
              <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-cream/90 backdrop-blur-sm text-[10px] font-mono uppercase text-espresso-muted border border-espresso/10">
                {item.category}
              </div>
              <div className="absolute bottom-3 left-3 right-3">
                <h3 className="text-[13px] font-display font-bold text-white drop-shadow">{item.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />

      {/* Modal */}
      {active && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setActive(null)}>
          <div className="relative max-w-3xl w-full bg-cream-light rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-espresso/10">
              <div>
                <span className="text-[10px] font-mono text-espresso-muted uppercase">{active.category}</span>
                <h3 className="text-[14px] font-display font-bold text-espresso">{active.title}</h3>
              </div>
              <button onClick={() => setActive(null)} className="p-1 text-espresso-muted hover:text-espresso"><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-cream-dark flex items-center justify-center p-2 max-h-[70vh]">
              {active.type === "video" ? (
                <video src={active.url} controls autoPlay playsInline className="max-h-[65vh] w-auto rounded-xl" />
              ) : (
                <img src={active.url} alt={active.title} className="max-h-[65vh] w-auto object-contain rounded-xl" />
              )}
            </div>
            <div className="p-4 border-t border-espresso/8">
              <p className="text-[12px] font-body text-espresso-muted">{active.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

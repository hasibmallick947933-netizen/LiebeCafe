"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Users, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import { TIME_SLOTS, SEATING_AREAS } from "../services/reservationStore";

export default function ReservationBanner() {
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[3]); // 5:00 PM - 6:30 PM
  const [partySize, setPartySize] = useState(2);

  return (
    <section className="py-24 bg-gradient-to-b from-[#180e0a] via-[#1f120c] to-[#130a06] text-white border-y border-[#D4A373]/20 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#7b5039]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Selling Points */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/40">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A373]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#D4A373] font-semibold">
                Guaranteed Table Seating
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
              Reserve Your Table in a Preferred Time Slot
            </h2>

            <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
              Skip the queue and secure your spot in our intimate indoor seating or outdoor canopy.
              We hold your table for your selected slot with a nominal, fully adjustable deposit of{" "}
              <strong className="text-[#D4A373] font-semibold">₹100</strong>.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-black/40 border border-zinc-800">
                <Clock className="w-5 h-5 text-[#D4A373] mb-2" />
                <h4 className="text-sm font-semibold text-white">6 Daily Slots</h4>
                <p className="text-xs text-zinc-400 mt-1">90 minutes of dedicated unhurried seating.</p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-zinc-800">
                <ShieldCheck className="w-5 h-5 text-[#D4A373] mb-2" />
                <h4 className="text-sm font-semibold text-white">₹100 Flat Deposit</h4>
                <p className="text-xs text-zinc-400 mt-1">Deducted from your final food & coffee bill.</p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-zinc-800">
                <Users className="w-5 h-5 text-[#D4A373] mb-2" />
                <h4 className="text-sm font-semibold text-white">Instant Confirmation</h4>
                <p className="text-xs text-zinc-400 mt-1">Digital booking voucher & instant SMS/Receipt.</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Quick Slot Card */}
          <div className="lg:col-span-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#241610]/90 border border-[#D4A373]/30 shadow-2xl backdrop-blur-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div>
                  <h3 className="text-xl font-serif font-bold text-white">
                    Quick Booking Check
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Select your preferred slot & guests to begin
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-400 uppercase font-mono">Slot Deposit</div>
                  <div className="text-2xl font-mono font-bold text-[#D4A373]">₹100</div>
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-zinc-300 block">
                  Select Time Slot:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-lg text-xs font-medium text-center transition-all ${
                        selectedSlot === slot
                          ? "bg-[#D4A373] text-[#130a06] font-bold shadow-md shadow-[#D4A373]/20"
                          : "bg-black/40 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              {/* Party Size */}
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-zinc-300 block">
                  Number of Guests:
                </label>
                <div className="flex items-center gap-3">
                  {[1, 2, 4, 6, 8].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPartySize(size)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
                        partySize === size
                          ? "bg-[#D4A373] text-[#130a06]"
                          : "bg-black/40 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                      }`}
                    >
                      {size} {size === 1 ? "Guest" : "Guests"}
                    </button>
                  ))}
                </div>
              </div>

              {/* CTA Link to Full Reserve Page */}
              <Link
                href={`/reserve?slot=${encodeURIComponent(selectedSlot)}&guests=${partySize}`}
                className="w-full py-4 rounded-xl text-sm font-bold text-[#130a06] bg-gradient-to-r from-[#D4A373] via-[#E7C7A4] to-[#B8824A] hover:brightness-110 shadow-xl shadow-[#D4A373]/25 flex items-center justify-center gap-2 transition-all group"
              >
                <span>Proceed to Reserve Table (Pay ₹100)</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <div className="text-center text-[11px] text-zinc-400">
                🔒 256-Bit SSL Encrypted. Fully refundable upon arrival or adjusted against bill.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

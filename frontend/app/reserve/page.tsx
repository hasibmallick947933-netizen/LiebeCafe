"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ReservationService,
  Reservation,
  TIME_SLOTS,
  SEATING_AREAS,
} from "@/services/reservationStore";
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  CreditCard,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  Printer,
  ChevronLeft,
} from "lucide-react";

function ReserveContent() {
  const searchParams = useSearchParams();
  const todayStr = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState(searchParams.get("slot") || TIME_SLOTS[3]);
  const [guests, setGuests] = useState(Number(searchParams.get("guests")) || 2);
  const [seatingArea, setSeatingArea] = useState<"Indoor Aesthetic" | "Outdoor Canopy" | "Window View" | "Any Available">("Indoor Aesthetic");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [error, setError] = useState("");

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(async () => {
      const payId = `pay_${Date.now().toString().slice(-6)}_RZP`;
      const res = await ReservationService.createReservationAsync({
        customerName, email, phone, date, timeSlot, guests, seatingArea,
        specialRequests: specialRequests.trim() || undefined,
        paymentStatus: "PAID",
        paymentId: payId,
        paymentMethod: paymentMethod === "UPI" ? `UPI (${upiId || "QR"})` : paymentMethod,
        reservationStatus: "CONFIRMED",
      });
      setConfirmed(res);
      setIsProcessing(false);
      setStep(3);
    }, 1000);
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-cream-dark/60 border border-espresso/10 text-[13px] font-body text-espresso placeholder-espresso-soft focus:outline-none focus:border-espresso/30";

  return (
    <div className="pt-24 sm:pt-28 pb-16 sm:pb-20 max-w-3xl mx-auto px-4 sm:px-10">
      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-3 mb-10 text-[11px] font-mono">
        {["Slot & Details", "₹100 Payment", "Confirmed"].map((label, i) => {
          const idx = i + 1;
          const done = step >= idx;
          return (
            <React.Fragment key={label}>
              {i > 0 && <span className="w-6 h-px bg-espresso/15" />}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
                done ? "border-espresso/30 text-espresso" : "border-espresso/10 text-espresso-soft"
              }`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  done ? (idx === 3 && step === 3 ? "bg-emerald-600 text-white" : "bg-espresso text-cream") : "bg-cream-dark text-espresso-soft"
                }`}>{idx}</span>
                <span className="hidden sm:inline">{label}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-8">
          <div className="max-w-lg">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-espresso-muted mb-2">Table Reservation</p>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-espresso mb-2">Book Your Table</h1>
            <p className="text-[13px] font-body text-espresso-muted">
              Select a date, 90-minute time slot, and seating area. <strong className="text-gold-dark">₹100</strong> deposit secures your spot.
            </p>
          </div>

          <form onSubmit={handleProceed} className="p-4 sm:p-8 rounded-2xl bg-cream-light border border-espresso/8 space-y-6 sm:space-y-7">
            {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12px] font-body">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-espresso-muted flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 text-gold" />Date
                </label>
                <input type="date" min={todayStr} value={date} onChange={(e) => setDate(e.target.value)} required className={inputClass} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono uppercase tracking-wider text-espresso-muted flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gold" />Guests
                </label>
                <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={inputClass}>
                  {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n} {n===1?"Person":"People"}</option>)}
                </select>
              </div>
            </div>

            {/* Time Slots */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-espresso-muted flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gold" />Time Slot (90 min)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {TIME_SLOTS.map(slot => (
                  <button key={slot} type="button" onClick={() => setTimeSlot(slot)}
                    className={`p-3 rounded-xl text-[12px] font-body font-medium text-center transition-all ${
                      timeSlot === slot ? "bg-espresso text-cream" : "bg-cream-dark/60 text-espresso-muted border border-espresso/8 hover:border-espresso/20"
                    }`}
                  >{slot}</button>
                ))}
              </div>
            </div>

            {/* Seating */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase tracking-wider text-espresso-muted flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold" />Seating Area
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SEATING_AREAS.map(area => (
                  <button key={area} type="button" onClick={() => setSeatingArea(area)}
                    className={`p-2.5 rounded-xl text-[11px] font-body font-medium transition-all ${
                      seatingArea === area ? "bg-gold/15 border border-gold text-espresso" : "bg-cream-dark/60 text-espresso-muted border border-espresso/8"
                    }`}
                  >{area}</button>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="border-t border-espresso/8 pt-6 space-y-4">
              <h3 className="text-[13px] font-display font-bold text-espresso uppercase tracking-wider">Contact</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" placeholder="Full Name *" value={customerName} onChange={e=>setCustomerName(e.target.value)} required className={inputClass} />
                <input type="email" placeholder="Email *" value={email} onChange={e=>setEmail(e.target.value)} required className={inputClass} />
                <input type="tel" placeholder="+91 Phone *" value={phone} onChange={e=>setPhone(e.target.value)} required className={inputClass} />
              </div>
              <input type="text" placeholder="Special requests (optional)" value={specialRequests} onChange={e=>setSpecialRequests(e.target.value)} className={inputClass} />
            </div>

            {/* Submit */}
            <div className="flex items-center justify-between pt-4 border-t border-espresso/8">
              <div>
                <span className="text-[11px] font-mono text-espresso-muted">Deposit:</span>
                <span className="text-xl font-mono font-bold text-gold-dark ml-2">₹100</span>
              </div>
              <button type="submit"
                className="px-7 py-3 rounded-full text-[12px] font-body font-semibold text-cream bg-espresso hover:bg-espresso-light flex items-center gap-2 transition-colors"
              >Pay ₹100 <ArrowRight className="w-3.5 h-3.5" /></button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-6">
          <button onClick={() => setStep(1)} className="flex items-center gap-1.5 text-[12px] font-body text-espresso-muted hover:text-espresso">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Summary */}
            <div className="md:col-span-5 p-5 rounded-2xl bg-cream-light border border-espresso/8 space-y-4">
              <h3 className="text-[14px] font-display font-bold text-espresso border-b border-espresso/8 pb-3">Summary</h3>
              {[
                ["Guest", customerName], ["Date", date], ["Slot", timeSlot],
                ["Guests", `${guests}`], ["Seating", seatingArea],
              ].map(([k,v]) => (
                <div key={k} className="flex justify-between text-[12px] font-body">
                  <span className="text-espresso-muted">{k}</span>
                  <span className="text-espresso font-medium">{v}</span>
                </div>
              ))}
              <div className="border-t border-espresso/8 pt-3 flex justify-between text-[14px] font-bold">
                <span>Total Deposit</span>
                <span className="text-gold-dark font-mono">₹100</span>
              </div>
            </div>

            {/* Payment */}
            <div className="md:col-span-7 p-6 rounded-2xl bg-cream-light border border-espresso/10 space-y-5">
              <h3 className="text-[16px] font-display font-bold text-espresso">Complete ₹100 Payment</h3>

              {[
                { id: "UPI", icon: Smartphone, label: "Instant UPI", sub: "GPay, PhonePe, Paytm" },
                { id: "Debit / Credit Card", icon: CreditCard, label: "Card", sub: "Visa, MC, RuPay" },
                { id: "Net Banking", icon: ShieldCheck, label: "Net Banking", sub: "All banks" },
              ].map(opt => (
                <label key={opt.id} onClick={() => setPaymentMethod(opt.id)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === opt.id ? "border-gold bg-gold/5" : "border-espresso/10 hover:border-espresso/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <opt.icon className="w-5 h-5 text-gold" />
                    <div>
                      <div className="text-[13px] font-body font-semibold text-espresso">{opt.label}</div>
                      <div className="text-[11px] text-espresso-muted">{opt.sub}</div>
                    </div>
                  </div>
                  <span className={`w-4 h-4 rounded-full border-2 ${paymentMethod === opt.id ? "border-gold bg-gold" : "border-espresso/20"}`} />
                </label>
              ))}

              {paymentMethod === "UPI" && (
                <input type="text" placeholder="UPI ID (e.g. name@okhdfcbank)" value={upiId}
                  onChange={e => setUpiId(e.target.value)} className={inputClass} />
              )}

              <button onClick={handlePay} disabled={isProcessing}
                className="w-full py-3.5 rounded-xl text-[12px] font-body font-bold text-cream bg-espresso hover:bg-espresso-light disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
              >
                {isProcessing ? "Verifying..." : <>Authorize & Pay ₹100 <ArrowRight className="w-3.5 h-3.5" /></>}
              </button>
              <p className="text-center text-[11px] text-espresso-soft">🔒 Secured with Razorpay</p>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && confirmed && (
        <div className="space-y-8 text-center">
          <div>
            <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <h1 className="text-3xl font-display font-bold text-espresso mb-1">Table Reserved!</h1>
            <p className="text-[13px] text-espresso-muted">Your ₹100 deposit is confirmed.</p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-cream-light border-2 border-gold/30 text-left space-y-5 max-w-lg mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-espresso/10">
              <span className="text-[11px] font-mono uppercase tracking-wider text-gold-dark">Liebe Cafe Reservation</span>
              <span className="text-xl font-mono font-bold text-gold-dark">{confirmed.bookingCode}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-[12px] font-body">
              {[
                ["Guest", confirmed.customerName], ["Date", confirmed.date],
                ["Slot", confirmed.timeSlot], ["Seating", `${confirmed.guests} • ${confirmed.seatingArea}`],
              ].map(([k,v]) => (
                <div key={k}>
                  <div className="text-espresso-soft text-[10px] font-mono uppercase">{k}</div>
                  <div className="text-espresso font-medium mt-0.5">{v}</div>
                </div>
              ))}
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700 font-medium">₹100 Paid ({confirmed.paymentMethod})</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-600">{confirmed.paymentId}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button onClick={() => window.print()} className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-[12px] font-body text-espresso-muted border border-espresso/15 hover:border-espresso/30">
              <Printer className="w-3.5 h-3.5" /> Print Pass
            </button>
            <Link href="/menu" className="px-5 py-2.5 rounded-full text-[12px] font-body font-semibold text-cream bg-espresso">
              Browse Menu
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ReservePage() {
  return (
    <div className="bg-[#F0EBE3] text-[#1A1A1A] min-h-screen">
      <Navbar />
      <Suspense fallback={<div className="min-h-screen pt-32 text-center text-espresso-soft text-[13px] font-mono">Loading...</div>}>
        <ReserveContent />
      </Suspense>
      <Footer />
    </div>
  );
}

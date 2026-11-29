"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ReservationService,
  Reservation,
  TIME_SLOTS,
} from "@/services/reservationStore";
import { GalleryItem } from "@/data/galleryData";
import { MenuItem, MENU_CATEGORIES } from "@/data/menuData";
import {
  ShieldCheck, Calendar, DollarSign, Search, CheckCircle2, AlertCircle,
  Trash2, Utensils, Download, RefreshCw, ExternalLink, UploadCloud,
  Lock, LogOut, Eye, EyeOff, ArrowRight,
} from "lucide-react";

function AdminContent() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "gallery"
      ? "gallery"
      : searchParams.get("tab") === "menu"
      ? "menu"
      : "reservations";

  // Auth Gate State
  const [authStatus, setAuthStatus] = useState<
    "checking" | "unauthenticated" | "authenticated"
  >("checking");
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<"reservations" | "gallery" | "menu">(initialTab);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  const [filterDate, setFilterDate] = useState("");
  const [filterSlot, setFilterSlot] = useState("All");
  const [filterPayment, setFilterPayment] = useState<"All" | "PAID" | "PENDING">("All");
  const [searchTerm, setSearchTerm] = useState("");

  const [newGalleryType, setNewGalleryType] = useState<"image" | "video">("image");
  const [newGalleryTitle, setNewGalleryTitle] = useState("");
  const [newGalleryCategory, setNewGalleryCategory] = useState<
    "Ambience" | "Interior" | "Exterior" | "Coffee Craft" | "Bakery"
  >("Ambience");
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newGalleryFile, setNewGalleryFile] = useState<File | null>(null);
  const [newGalleryCaption, setNewGalleryCaption] = useState("");
  const [galleryMsg, setGalleryMsg] = useState("");
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  const [newMenuName, setNewMenuName] = useState("");
  const [newMenuCategory, setNewMenuCategory] = useState("Specialty Coffee");
  const [newMenuPrice, setNewMenuPrice] = useState(200);
  const [newMenuDesc, setNewMenuDesc] = useState("");
  const [newMenuIsVeg, setNewMenuIsVeg] = useState(true);

  const loadData = async (tok?: string | null) => {
    const activeTok = tok !== undefined ? tok : adminToken;
    setReservations(ReservationService.getReservations());
    setGalleryItems(ReservationService.getGallery());
    setMenuItems(ReservationService.getMenu());

    const [resList, galList, menuList] = await Promise.all([
      ReservationService.fetchReservationsAsync(activeTok),
      ReservationService.fetchGalleryAsync(),
      ReservationService.fetchMenuAsync(),
    ]);
    setReservations(resList);
    setGalleryItems(galList);
    setMenuItems(menuList);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated) {
          setAdminToken(data.token || null);
          setAuthStatus("authenticated");
        } else {
          setAuthStatus("unauthenticated");
        }
      })
      .catch(() => {
        if (!cancelled) setAuthStatus("unauthenticated");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    loadData(adminToken);
    const syncLocal = () => {
      setReservations(ReservationService.getReservations());
      setGalleryItems(ReservationService.getGallery());
      setMenuItems(ReservationService.getMenu());
    };
    const events = ["reservations-updated", "gallery-updated", "menu-updated"];
    events.forEach((e) => window.addEventListener(e, syncLocal));
    return () => events.forEach((e) => window.removeEventListener(e, syncLocal));
  }, [authStatus, adminToken]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setAuthError("Please enter the admin password.");
      return;
    }

    setIsLoggingIn(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();

      if (res.ok && data?.authenticated) {
        setPasswordInput("");
        setAdminToken(data.token || null);
        setAuthStatus("authenticated");
      } else {
        setAuthError(data?.message || "Incorrect password. Access denied.");
      }
    } catch {
      setAuthError("Unable to verify password right now. Try again.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    setAdminToken(null);
    setAuthStatus("unauthenticated");
    setReservations([]);
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl bg-cream-dark/60 border border-espresso/8 text-[12px] font-body text-espresso placeholder-espresso-soft focus:outline-none focus:border-espresso/25";

  if (authStatus === "checking") {
    return (
      <div className="min-h-[75vh] pt-36 pb-20 flex flex-col items-center justify-center px-6">
        <div className="w-10 h-10 rounded-full border-2 border-espresso/15 border-t-espresso animate-spin mb-4" />
        <p className="text-[12px] font-mono uppercase tracking-widest text-espresso-muted">
          Verifying Admin Access...
        </p>
      </div>
    );
  }

  if (authStatus !== "authenticated") {
    return (
      <div className="min-h-[82vh] pt-32 pb-20 flex items-center justify-center px-6">
        <div className="w-full max-w-md p-7 sm:p-9 rounded-3xl bg-cream-light border border-espresso/10 shadow-xl shadow-espresso/5 space-y-6">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] text-[#D4B882] flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-espresso-muted">
                Liebe Cafe Staff Portal
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-espresso mt-1">
                Admin Sign In
              </h1>
            </div>
            <p className="text-[12px] font-body text-espresso-muted leading-relaxed">
              This portal is restricted to cafe staff. Enter the administrator password to view bookings, payment status, and gallery controls.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[12px] font-body flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-[11px] font-mono uppercase tracking-wider text-espresso-muted block"
              >
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  autoFocus
                  required
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-cream-dark/70 border border-espresso/15 text-[13px] font-body text-espresso placeholder-espresso-soft focus:outline-none focus:border-espresso"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-espresso-muted hover:text-espresso transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-full text-[12px] font-body font-semibold tracking-wide text-cream bg-espresso hover:bg-espresso-light disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>{isLoggingIn ? "Verifying..." : "Unlock Admin Dashboard"}</span>
              {!isLoggingIn && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </form>

          <div className="pt-2 border-t border-espresso/8 flex items-center justify-between text-[11px] font-body text-espresso-muted">
            <Link href="/" className="hover:text-espresso transition-colors">
              ← Return to Cafe
            </Link>
            <Link href="/reserve" className="text-gold-dark hover:underline">
              Book a Table
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stats = ReservationService.getStats(reservations);

  const filteredRes = reservations.filter((r) => {
    return (
      (!filterDate || r.date === filterDate) &&
      (filterSlot === "All" || r.timeSlot === filterSlot) &&
      (filterPayment === "All" || r.paymentStatus === filterPayment) &&
      (r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.bookingCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.phone.includes(searchTerm))
    );
  });

  const exportCSV = () => {
    const h = "BookingCode,Customer,Phone,Date,Slot,Guests,Seating,Deposit,PaymentStatus\n";
    const rows = filteredRes
      .map(
        (r) =>
          `"${r.bookingCode}","${r.customerName}","${r.phone}","${r.date}","${r.timeSlot}",${r.guests},"${r.seatingArea}",${r.depositAmount},"${r.paymentStatus}"`
      )
      .join("\n");
    const blob = new Blob([h + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Liebe_Reservations_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim() || (!newGalleryUrl.trim() && !newGalleryFile)) return;
    setIsUploadingGallery(true);
    try {
      await ReservationService.addGalleryItemAsync(
        {
          type: newGalleryType,
          title: newGalleryTitle.trim(),
          category: newGalleryCategory,
          url: newGalleryUrl.trim(),
          caption: newGalleryCaption.trim() || newGalleryTitle.trim(),
          featured: true,
        },
        adminToken,
        newGalleryFile
      );
      setNewGalleryTitle("");
      setNewGalleryUrl("");
      setNewGalleryFile(null);
      setNewGalleryCaption("");
      setGalleryMsg(
        newGalleryFile && ReservationService.isRemoteEnabled()
          ? "Uploaded to Cloudinary & published!"
          : "Published!"
      );
      setTimeout(() => setGalleryMsg(""), 3500);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewGalleryFile(file);
    setNewGalleryType(file.type.startsWith("video") ? "video" : "image");
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setNewGalleryUrl(ev.target.result as string);
        if (!newGalleryTitle) setNewGalleryTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuName.trim()) return;
    await ReservationService.addMenuItemAsync(
      {
        name: newMenuName.trim(),
        category: newMenuCategory,
        price: newMenuPrice,
        description: newMenuDesc.trim(),
        isVeg: newMenuIsVeg,
      },
      adminToken
    );
    setNewMenuName("");
    setNewMenuDesc("");
  };

  return (
    <div className="pt-24 sm:pt-28 pb-16 sm:pb-20 max-w-7xl mx-auto px-4 sm:px-10 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-5 border-b border-espresso/10 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-gold" />
            <h1 className="text-2xl font-display font-bold text-espresso">Admin Dashboard</h1>
          </div>
          <p className="text-[12px] font-body text-espresso-muted">
            Reservations, gallery, and menu management.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData(adminToken)}
            className="p-2 rounded-xl bg-cream-dark border border-espresso/8 text-espresso-muted hover:text-espresso"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl text-[12px] font-body text-espresso-muted border border-espresso/8 hover:border-espresso/20 flex items-center gap-1.5"
          >
            View Site <ExternalLink className="w-3 h-3 text-gold" />
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-[12px] font-body font-medium text-cream bg-espresso hover:bg-espresso-light flex items-center gap-1.5 transition-colors"
            title="Lock Admin Dashboard"
          >
            <LogOut className="w-3.5 h-3.5 text-[#D4B882]" />
            <span>Lock / Logout</span>
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Bookings", value: stats.totalBookings, icon: Calendar, sub: `${stats.todayCount} today` },
          { label: "Deposits (₹)", value: `₹${stats.totalDepositCollected}`, icon: DollarSign, sub: "₹100 per booking", accent: true },
          { label: "Paid", value: stats.paidCount, icon: CheckCircle2, sub: stats.totalBookings > 0 ? `${Math.round((stats.paidCount / stats.totalBookings) * 100)}%` : "0%", green: true },
          { label: "Pending", value: stats.pendingCount, icon: AlertCircle, sub: "Awaiting deposit", amber: true },
        ].map((s, i) => (
          <div
            key={i}
            className={`p-4 rounded-2xl bg-cream-light border ${
              s.green ? "border-emerald-200" : s.amber ? "border-amber-200" : "border-espresso/8"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase text-espresso-muted">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.green ? "text-emerald-600" : s.amber ? "text-amber-500" : "text-gold"}`} />
            </div>
            <div
              className={`text-2xl font-mono font-bold ${
                s.green ? "text-emerald-600" : s.amber ? "text-amber-500" : s.accent ? "text-gold-dark" : "text-espresso"
              }`}
            >
              {s.value}
            </div>
            <div className="text-[10px] font-body text-espresso-soft mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-espresso/8 pb-2 overflow-x-auto whitespace-nowrap">
        {([
          { id: "reservations" as const, icon: Calendar, label: `Reservations (${reservations.length})` },
          { id: "gallery" as const, icon: UploadCloud, label: `Gallery (${galleryItems.length})` },
          { id: "menu" as const, icon: Utensils, label: `Menu (${menuItems.length})` },
        ]).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[12px] font-body font-medium transition-all ${
              activeTab === t.id ? "bg-espresso text-cream" : "text-espresso-muted hover:text-espresso"
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* RESERVATIONS TAB */}
      {activeTab === "reservations" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-espresso-soft absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className={inputClass}
              />
              {filterDate && (
                <button onClick={() => setFilterDate("")} className="text-[11px] text-espresso-muted">
                  Clear
                </button>
              )}
            </div>
            <select value={filterSlot} onChange={(e) => setFilterSlot(e.target.value)} className={inputClass}>
              <option value="All">All Slots</option>
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value as any)}
                className={inputClass}
              >
                <option value="All">All Payment</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
              </select>
              <button
                onClick={exportCSV}
                className="p-2.5 rounded-xl bg-cream-dark border border-espresso/8 text-espresso-muted hover:text-espresso shrink-0"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-espresso/8 bg-cream-light overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px] font-body">
                <thead className="bg-cream-dark text-espresso-muted uppercase font-mono text-[10px] border-b border-espresso/8">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Date & Slot</th>
                    <th className="py-3 px-4">Guests</th>
                    <th className="py-3 px-4">₹100 Deposit</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-espresso/5">
                  {filteredRes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-espresso-soft">
                        No reservations match.
                      </td>
                    </tr>
                  ) : (
                    filteredRes.map((r) => (
                      <tr key={r.id} className="hover:bg-cream-dark/40">
                        <td className="py-3 px-4 font-mono font-bold text-gold-dark">
                          {r.bookingCode}
                          <div className="text-[10px] text-espresso-soft font-normal">
                            {new Date(r.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-espresso">{r.customerName}</div>
                          <div className="text-[10px] text-espresso-soft">{r.phone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-espresso">{r.date}</div>
                          <div className="text-[10px] text-gold-dark font-mono">{r.timeSlot}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div>{r.guests} guests</div>
                          <div className="text-[10px] text-espresso-soft">{r.seatingArea}</div>
                          {r.specialRequests && (
                            <div className="text-[10px] text-gold-dark italic truncate max-w-[120px]">
                              "{r.specialRequests}"
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() =>
                              ReservationService.updatePaymentStatusAsync(
                                r.id,
                                r.paymentStatus === "PAID" ? "PENDING" : "PAID",
                                adminToken
                              )
                            }
                            className={`px-2 py-1 rounded-full text-[10px] font-mono font-semibold flex items-center gap-1 ${
                              r.paymentStatus === "PAID"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {r.paymentStatus === "PAID" ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                PAID ₹100
                              </>
                            ) : (
                              <>
                                <AlertCircle className="w-3 h-3" />
                                PENDING
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={r.reservationStatus}
                            onChange={(e) =>
                              ReservationService.updateReservationStatusAsync(
                                r.id,
                                e.target.value as any,
                                adminToken
                              )
                            }
                            className="bg-cream-dark border border-espresso/10 text-espresso rounded-lg px-2 py-1 text-[10px] focus:outline-none"
                          >
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="SEATED">SEATED</option>
                            <option value="PENDING">PENDING</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              if (confirm("Delete?"))
                                ReservationService.deleteReservationAsync(r.id, adminToken);
                            }}
                            className="p-1.5 rounded-lg text-espresso-soft hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY TAB */}
      {activeTab === "gallery" && (
        <div className="space-y-8">
          <div className="p-6 rounded-2xl bg-cream-light border border-espresso/10 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-display font-bold text-espresso flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-gold" />
                  Add Media
                </h3>
                <p className="text-[11px] text-espresso-muted mt-0.5">
                  Upload photos/videos to Cloudinary or paste URLs.
                </p>
              </div>
              <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-cream-dark border border-espresso/8">
                <button
                  onClick={() => setNewGalleryType("image")}
                  className={`px-3 py-1 rounded text-[11px] font-body ${
                    newGalleryType === "image" ? "bg-espresso text-cream" : "text-espresso-muted"
                  }`}
                >
                  Image
                </button>
                <button
                  onClick={() => setNewGalleryType("video")}
                  className={`px-3 py-1 rounded text-[11px] font-body ${
                    newGalleryType === "video" ? "bg-espresso text-cream" : "text-espresso-muted"
                  }`}
                >
                  Video
                </button>
              </div>
            </div>
            {galleryMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {galleryMsg}
              </div>
            )}
            <form onSubmit={handleAddGallery} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Title *"
                  value={newGalleryTitle}
                  onChange={(e) => setNewGalleryTitle(e.target.value)}
                  required
                  className={inputClass}
                />
                <select
                  value={newGalleryCategory}
                  onChange={(e) => setNewGalleryCategory(e.target.value as any)}
                  className={inputClass}
                >
                  <option value="Coffee Craft">Coffee Craft</option>
                  <option value="Interior">Interior</option>
                  <option value="Exterior">Exterior</option>
                  <option value="Ambience">Ambience</option>
                  <option value="Bakery">Bakery</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Cloudinary URL or choose a file..."
                  value={newGalleryFile ? newGalleryFile.name : newGalleryUrl}
                  onChange={(e) => {
                    setNewGalleryFile(null);
                    setNewGalleryUrl(e.target.value);
                  }}
                  required={!newGalleryFile}
                  className={`${inputClass} flex-1`}
                />
                <label className="px-4 py-2.5 rounded-xl bg-cream-dark border border-espresso/8 hover:border-espresso/20 text-[11px] font-body text-espresso-muted cursor-pointer flex items-center gap-1.5 shrink-0">
                  <UploadCloud className="w-3.5 h-3.5 text-gold" />
                  File
                  <input
                    type="file"
                    accept={newGalleryType === "video" ? "video/*" : "image/*"}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Caption"
                value={newGalleryCaption}
                onChange={(e) => setNewGalleryCaption(e.target.value)}
                className={inputClass}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isUploadingGallery}
                  className="px-5 py-2.5 rounded-full text-[12px] font-body font-semibold text-cream bg-espresso hover:bg-espresso-light disabled:opacity-50"
                >
                  {isUploadingGallery ? "Publishing..." : "Publish"}
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-cream-light border border-espresso/8 flex items-start gap-3"
              >
                <div className="w-20 h-14 rounded-lg bg-cream-dark overflow-hidden shrink-0 border border-espresso/8">
                  {item.type === "video" ? (
                    <video src={item.url} muted className="w-full h-full object-cover" />
                  ) : (
                    <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] font-mono text-gold-dark uppercase">{item.category}</span>
                  <h4 className="text-[12px] font-body font-semibold text-espresso truncate">
                    {item.title}
                  </h4>
                </div>
                <button
                  onClick={() => {
                    if (confirm("Remove?"))
                      ReservationService.deleteGalleryItemAsync(item.id, adminToken);
                  }}
                  className="p-1 text-espresso-soft hover:text-red-500 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MENU TAB */}
      {activeTab === "menu" && (
        <div className="space-y-8">
          <div className="p-6 rounded-2xl bg-cream-light border border-espresso/8 space-y-4">
            <h3 className="text-[14px] font-display font-bold text-espresso flex items-center gap-2">
              <Utensils className="w-4 h-4 text-gold" />
              Add Item
            </h3>
            <form onSubmit={handleAddMenu} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                placeholder="Item name *"
                value={newMenuName}
                onChange={(e) => setNewMenuName(e.target.value)}
                required
                className={`${inputClass} sm:col-span-4`}
              />
              <select
                value={newMenuCategory}
                onChange={(e) => setNewMenuCategory(e.target.value)}
                className={`${inputClass} sm:col-span-3`}
              >
                {MENU_CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={newMenuPrice}
                onChange={(e) => setNewMenuPrice(Number(e.target.value))}
                required
                className={`${inputClass} sm:col-span-2`}
              />
              <div className="sm:col-span-3 flex items-center gap-3">
                <label className="flex items-center gap-1 text-[11px] font-body text-espresso-muted cursor-pointer">
                  <input
                    type="radio"
                    name="veg"
                    checked={newMenuIsVeg}
                    onChange={() => setNewMenuIsVeg(true)}
                  />
                  Veg
                </label>
                <label className="flex items-center gap-1 text-[11px] font-body text-espresso-muted cursor-pointer">
                  <input
                    type="radio"
                    name="veg"
                    checked={!newMenuIsVeg}
                    onChange={() => setNewMenuIsVeg(false)}
                  />
                  Non-Veg
                </label>
              </div>
              <input
                type="text"
                placeholder="Description"
                value={newMenuDesc}
                onChange={(e) => setNewMenuDesc(e.target.value)}
                className={`${inputClass} sm:col-span-10`}
              />
              <div className="sm:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-[12px] font-body font-semibold text-cream bg-espresso hover:bg-espresso-light"
                >
                  Add
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-cream-light border border-espresso/8 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        item.isVeg ? "bg-emerald-500" : "bg-red-500"
                      }`}
                    />
                    <span className="text-[13px] font-body font-semibold text-espresso">
                      {item.name}
                    </span>
                    <span className="text-[12px] font-mono text-gold-dark">₹{item.price}</span>
                  </div>
                  <p className="text-[11px] text-espresso-muted">{item.description}</p>
                  <span className="text-[9px] font-mono text-espresso-soft uppercase">
                    {item.category}
                  </span>
                </div>
                <button
                  onClick={() => ReservationService.deleteMenuItemAsync(item.id, adminToken)}
                  className="p-1 text-espresso-soft hover:text-red-500 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <div className="bg-[#F0EBE3] text-[#1A1A1A] min-h-screen">
      <Navbar />
      <Suspense
        fallback={
          <div className="min-h-screen pt-32 text-center text-espresso-soft text-[13px] font-mono">
            Loading...
          </div>
        }
      >
        <AdminContent />
      </Suspense>
      <Footer />
    </div>
  );
}

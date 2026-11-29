import { INITIAL_MENU_ITEMS, MenuItem } from "../data/menuData";
import { INITIAL_GALLERY_ITEMS, GalleryItem } from "../data/galleryData";

export interface Reservation {
  id: string;
  bookingCode: string;
  customerName: string;
  email: string;
  phone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  guests: number;
  seatingArea: "Indoor Aesthetic" | "Outdoor Canopy" | "Window View" | "Any Available";
  specialRequests?: string;
  depositAmount: number; // 100
  paymentStatus: "PAID" | "PENDING" | "REFUNDED";
  paymentId?: string;
  paymentMethod?: string;
  reservationStatus: "CONFIRMED" | "PENDING" | "SEATED" | "CANCELLED";
  createdAt: string;
}

export const TIME_SLOTS = [
  "11:00 AM - 12:30 PM",
  "01:00 PM - 02:30 PM",
  "03:00 PM - 04:30 PM",
  "05:00 PM - 06:30 PM",
  "07:00 PM - 08:30 PM",
  "09:00 PM - 10:30 PM",
];

export const SEATING_AREAS = [
  "Indoor Aesthetic",
  "Outdoor Canopy",
  "Window View",
  "Any Available",
] as const;

const STORAGE_KEYS = {
  RESERVATIONS: "liebe_reservations_v1",
  GALLERY: "liebe_gallery_v1",
  MENU: "liebe_menu_v1",
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

function normalizeDoc<T extends { id?: string; _id?: string }>(doc: T): T & { id: string } {
  return {
    ...doc,
    id: doc.id || doc._id || `item-${Date.now()}`,
  };
}

const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: "res-101",
    bookingCode: "LB-84920",
    customerName: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+91 98201 44512",
    date: new Date().toISOString().split("T")[0],
    timeSlot: "07:00 PM - 08:30 PM",
    guests: 2,
    seatingArea: "Outdoor Canopy",
    specialRequests: "Anniversary table setup with candles",
    depositAmount: 100,
    paymentStatus: "PAID",
    paymentId: "pay_LB84920_RZP",
    paymentMethod: "UPI (Google Pay)",
    reservationStatus: "CONFIRMED",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "res-102",
    bookingCode: "LB-31094",
    customerName: "Priyanka Sen",
    email: "priyanka.s@example.com",
    phone: "+91 98310 99420",
    date: new Date().toISOString().split("T")[0],
    timeSlot: "05:00 PM - 06:30 PM",
    guests: 4,
    seatingArea: "Indoor Aesthetic",
    specialRequests: "Corner quiet table for book discussion",
    depositAmount: 100,
    paymentStatus: "PAID",
    paymentId: "pay_LB31094_RZP",
    paymentMethod: "Credit Card",
    reservationStatus: "CONFIRMED",
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
  },
  {
    id: "res-103",
    bookingCode: "LB-55129",
    customerName: "Rohan Mukherjee",
    email: "rohan.m@example.com",
    phone: "+91 97482 12093",
    date: new Date().toISOString().split("T")[0],
    timeSlot: "09:00 PM - 10:30 PM",
    guests: 2,
    seatingArea: "Window View",
    depositAmount: 100,
    paymentStatus: "PENDING",
    paymentMethod: "Cash on Arrival (Deposit Unverified)",
    reservationStatus: "PENDING",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

export const ReservationService = {
  isRemoteEnabled(): boolean {
    return Boolean(API_BASE);
  },

  // ───────── RESERVATIONS ─────────
  getReservations(): Reservation[] {
    if (typeof window === "undefined") return INITIAL_RESERVATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.RESERVATIONS);
      if (!stored) {
        localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(INITIAL_RESERVATIONS));
        return INITIAL_RESERVATIONS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_RESERVATIONS;
    }
  },

  async fetchReservationsAsync(token?: string | null): Promise<Reservation[]> {
    if (!API_BASE || !token) return this.getReservations();
    try {
      const res = await fetch(`${API_BASE}/reservations`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to fetch reservations");
      const json = await res.json();
      const list = (json.data || []).map(normalizeDoc) as Reservation[];
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
      return list;
    } catch {
      return this.getReservations();
    }
  },

  createReservation(
    data: Omit<Reservation, "id" | "bookingCode" | "createdAt" | "depositAmount">
  ): Reservation {
    const codeNumber = Math.floor(10000 + Math.random() * 90000);
    const newReservation: Reservation = {
      ...data,
      id: `res-${Date.now()}`,
      bookingCode: `LB-${codeNumber}`,
      depositAmount: 100,
      createdAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      const list = this.getReservations();
      list.unshift(newReservation);
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
      window.dispatchEvent(new Event("reservations-updated"));
    }

    return newReservation;
  },

  async createReservationAsync(
    data: Omit<Reservation, "id" | "bookingCode" | "createdAt" | "depositAmount">
  ): Promise<Reservation> {
    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/reservations`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          const json = await res.json();
          const saved = normalizeDoc(json.data) as Reservation;
          const list = this.getReservations();
          list.unshift(saved);
          localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
          window.dispatchEvent(new Event("reservations-updated"));
          return saved;
        }
      } catch {
        // fallback to local store below
      }
    }
    return this.createReservation(data);
  },

  updatePaymentStatus(id: string, paymentStatus: "PAID" | "PENDING" | "REFUNDED") {
    if (typeof window === "undefined") return;
    const list = this.getReservations().map((item) =>
      item.id === id
        ? {
            ...item,
            paymentStatus,
            reservationStatus: paymentStatus === "PAID" ? "CONFIRMED" : item.reservationStatus,
          }
        : item
    );
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
    window.dispatchEvent(new Event("reservations-updated"));
  },

  async updatePaymentStatusAsync(
    id: string,
    paymentStatus: "PAID" | "PENDING" | "REFUNDED",
    token?: string | null
  ) {
    this.updatePaymentStatus(id, paymentStatus);
    if (API_BASE && token && !id.startsWith("res-")) {
      await fetch(`${API_BASE}/reservations/${id}/payment`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentStatus }),
      }).catch(() => {});
    }
  },

  updateReservationStatus(
    id: string,
    reservationStatus: "CONFIRMED" | "PENDING" | "SEATED" | "CANCELLED"
  ) {
    if (typeof window === "undefined") return;
    const list = this.getReservations().map((item) =>
      item.id === id ? { ...item, reservationStatus } : item
    );
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
    window.dispatchEvent(new Event("reservations-updated"));
  },

  async updateReservationStatusAsync(
    id: string,
    reservationStatus: "CONFIRMED" | "PENDING" | "SEATED" | "CANCELLED",
    token?: string | null
  ) {
    this.updateReservationStatus(id, reservationStatus);
    if (API_BASE && token && !id.startsWith("res-")) {
      await fetch(`${API_BASE}/reservations/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reservationStatus }),
      }).catch(() => {});
    }
  },

  deleteReservation(id: string) {
    if (typeof window === "undefined") return;
    const list = this.getReservations().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(list));
    window.dispatchEvent(new Event("reservations-updated"));
  },

  async deleteReservationAsync(id: string, token?: string | null) {
    this.deleteReservation(id);
    if (API_BASE && token && !id.startsWith("res-")) {
      await fetch(`${API_BASE}/reservations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  },

  getStats(items?: Reservation[]) {
    const list = items || this.getReservations();
    const today = new Date().toISOString().split("T")[0];
    const paidBookings = list.filter((r) => r.paymentStatus === "PAID");
    const pendingBookings = list.filter((r) => r.paymentStatus === "PENDING");
    return {
      totalBookings: list.length,
      paidCount: paidBookings.length,
      pendingCount: pendingBookings.length,
      totalDepositCollected: paidBookings.reduce((sum, r) => sum + r.depositAmount, 0),
      todayCount: list.filter((r) => r.date === today).length,
    };
  },

  // ───────── GALLERY ─────────
  getGallery(): GalleryItem[] {
    if (typeof window === "undefined") return INITIAL_GALLERY_ITEMS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.GALLERY);
      if (!stored) {
        localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(INITIAL_GALLERY_ITEMS));
        return INITIAL_GALLERY_ITEMS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_GALLERY_ITEMS;
    }
  },

  async fetchGalleryAsync(): Promise<GalleryItem[]> {
    if (!API_BASE) return this.getGallery();
    try {
      const res = await fetch(`${API_BASE}/gallery`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      const list = (json.data || []).map(normalizeDoc) as GalleryItem[];
      if (list.length > 0) {
        localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(list));
        return list;
      }
      return this.getGallery();
    } catch {
      return this.getGallery();
    }
  },

  addGalleryItem(item: Omit<GalleryItem, "id">): GalleryItem {
    const newItem: GalleryItem = { ...item, id: `g-${Date.now()}` };
    if (typeof window !== "undefined") {
      const list = this.getGallery();
      list.unshift(newItem);
      localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(list));
      window.dispatchEvent(new Event("gallery-updated"));
    }
    return newItem;
  },

  async addGalleryItemAsync(
    item: Omit<GalleryItem, "id">,
    token?: string | null,
    file?: File | null
  ): Promise<GalleryItem> {
    if (API_BASE && token) {
      try {
        let res: Response;
        if (file) {
          const form = new FormData();
          form.append("file", file);
          form.append("title", item.title);
          form.append("category", item.category);
          form.append("caption", item.caption);
          form.append("type", item.type);
          res = await fetch(`${API_BASE}/gallery/upload`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form,
          });
        } else {
          res = await fetch(`${API_BASE}/gallery`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(item),
          });
        }
        if (res.ok) {
          const json = await res.json();
          const saved = normalizeDoc(json.data) as GalleryItem;
          const list = this.getGallery();
          list.unshift(saved);
          localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(list));
          window.dispatchEvent(new Event("gallery-updated"));
          return saved;
        }
      } catch {
        // fallback below
      }
    }
    return this.addGalleryItem(item);
  },

  deleteGalleryItem(id: string) {
    if (typeof window === "undefined") return;
    const list = this.getGallery().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(list));
    window.dispatchEvent(new Event("gallery-updated"));
  },

  async deleteGalleryItemAsync(id: string, token?: string | null) {
    this.deleteGalleryItem(id);
    if (API_BASE && token && !id.startsWith("g-")) {
      await fetch(`${API_BASE}/gallery/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  },

  // ───────── MENU ─────────
  getMenu(): MenuItem[] {
    if (typeof window === "undefined") return INITIAL_MENU_ITEMS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.MENU);
      if (!stored) {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU_ITEMS));
        return INITIAL_MENU_ITEMS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_MENU_ITEMS;
    }
  },

  async fetchMenuAsync(): Promise<MenuItem[]> {
    if (!API_BASE) return this.getMenu();
    try {
      const res = await fetch(`${API_BASE}/menu`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      const list = (json.data || []).map(normalizeDoc) as MenuItem[];
      if (list.length > 0) {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(list));
        return list;
      }
      return this.getMenu();
    } catch {
      return this.getMenu();
    }
  },

  addMenuItem(item: Omit<MenuItem, "id">): MenuItem {
    const newItem: MenuItem = { ...item, id: `m-${Date.now()}` };
    if (typeof window !== "undefined") {
      const list = this.getMenu();
      list.unshift(newItem);
      localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(list));
      window.dispatchEvent(new Event("menu-updated"));
    }
    return newItem;
  },

  async addMenuItemAsync(item: Omit<MenuItem, "id">, token?: string | null): Promise<MenuItem> {
    if (API_BASE && token) {
      try {
        const res = await fetch(`${API_BASE}/menu`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const json = await res.json();
          const saved = normalizeDoc(json.data) as MenuItem;
          const list = this.getMenu();
          list.unshift(saved);
          localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(list));
          window.dispatchEvent(new Event("menu-updated"));
          return saved;
        }
      } catch {
        // fallback
      }
    }
    return this.addMenuItem(item);
  },

  deleteMenuItem(id: string) {
    if (typeof window === "undefined") return;
    const list = this.getMenu().filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(list));
    window.dispatchEvent(new Event("menu-updated"));
  },

  async deleteMenuItemAsync(id: string, token?: string | null) {
    this.deleteMenuItem(id);
    if (API_BASE && token && !id.startsWith("m-")) {
      await fetch(`${API_BASE}/menu/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  },
};

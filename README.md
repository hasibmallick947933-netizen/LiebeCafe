# Liebe Cafe - Full Stack Website

A modern, immersive web application for **Liebe Cafe**, featuring a sequence-driven cinematic landing page, full interactive menu, table reservation with mandatory ₹100 deposit across designated time slots, and a full-featured admin management portal with Cloudinary media integration.

---

## 🏗 Architecture & Stack

| Layer | Technology | Deployment Platform |
|---|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, Tailwind CSS, Framer Motion, Lucide Icons | **Vercel** |
| **Backend** | Node.js, Express, Multer, Streamifier | **Render** |
| **Database** | MongoDB Atlas (Mongoose ODM) | **MongoDB Cloud** |
| **Media / Storage** | Cloudinary CDN | **Cloudinary** |

---

## ✨ Features Built

### 1. Landing Page (Sequence-wise Video Storytelling)
- Implements the exact 3 videos in strict sequence:
  - **Sequence 01 (`Landing Page1.mp4`)**: *Bean Selection & Micron Grind* — Single estate Arabica split into precision cylinder.
  - **Sequence 02 (`Landing Page2.mp4`)**: *The Velvet Latte Swirl* — 65°C microfoam milk marrying golden espresso crema.
  - **Sequence 03 (`Landing Page3.mp4`)**: *The Gentle Hand-Pour Bloom* — Gooseneck kettle slow extraction over ceramic V60.
- Interactive hero video player with auto-looping sequence controller, progress bars, sound toggle, play/pause, and step tabs.
- Side-by-side chronological breakdown section with technical brew specifications (altitude, grind micron, tasting notes).
- Curated Menu highlights with dietary tags (Veg / Non-Veg).
- Ambience bento grid with real photos of the cafe (night exterior, canopy patio, interior cane lounge, pastry counter).
- Quick Reservation Banner with slot selector.

### 2. Interactive Menu (`/menu`)
- Categorized view: Specialty Coffee, Cold Brew & Iced, Matcha & Teas, Appetizers & Bites, Burgers & Sandwiches, Pizza & Pasta, Desserts & Bakery.
- Live search and filter by Diet (Pure Veg / Non-Veg).
- Guest Favorite badges and prices.
- **Original Printed Menu Modal**: Allows patrons to view scans of the original in-store printed menu cards.

### 3. Table Reservation System (`/reserve`)
- **6 Fixed Time Slots (90-Minute Seating)**:
  - `11:00 AM - 12:30 PM`
  - `01:00 PM - 02:30 PM`
  - `03:00 PM - 04:30 PM`
  - `05:00 PM - 06:30 PM`
  - `07:00 PM - 08:30 PM`
  - `09:00 PM - 10:30 PM`
- Seating preference selection: Indoor Aesthetic, Outdoor Canopy, Window View.
- Party size and special requests.
- **₹100 Mandatory Deposit**:
  - Payment checkout step with Instant UPI, Debit/Credit Card, and Net Banking simulation.
  - Hook-in ready for Razorpay SDK.
- **Confirmed Pass & Ticket**:
  - Generates unique booking code (e.g. `LB-84920`).
  - Printable/downloadable booking voucher with paid deposit reference.

### 4. Admin Management Dashboard (`/admin`)
- **Metrics Overview**:
  - Total Bookings count
  - Total Deposits Collected (`₹100 x paid bookings`)
  - Paid bookings vs Pending bookings
  - Today's reservations count
- **Live Bookings Table**:
  - Search by customer name, phone, email, or booking code.
  - Filter by date, time slot, and payment status (Paid / Pending).
  - One-click toggle between **PAID (₹100 Verified)** and **PENDING**.
  - Update status (`CONFIRMED`, `SEATED`, `CANCELLED`).
  - Export reservations report to **CSV**.
- **Gallery Media Manager**:
  - Add new photos and videos to the live gallery.
  - Supports direct Cloudinary CDN links and local file uploads.
  - Instant live removal / deletion.
- **Menu Items Manager**:
  - Add new items and manage pricing and dietary flags.

---

## 🚀 Deployment Guide

### Deploying Frontend to Vercel
1. Push this repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **"Add New Project"**.
3. Select the repository and set the **Root Directory** to `frontend`.
4. Build command is automatically detected (`next build`), framework: `Next.js`.
5. Add environment variable:
   ```env
   NEXT_PUBLIC_API_URL=https://your-render-backend.onrender.com/api
   ```
6. Click **Deploy**.

### Deploying Backend to Render
1. Go to [Render](https://render.com) and click **"New Web Service"** (or use Blueprint with `backend/render.yaml`).
2. Set Root Directory to `backend`.
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `node server.js`
5. Configure Environment Variables in Render Dashboard:
   ```env
   PORT=5001
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/liebe_cafe?retryWrites=true&w=majority
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   FRONTEND_URL=https://your-vercel-app.vercel.app
   ```
6. Click **Create Web Service**.

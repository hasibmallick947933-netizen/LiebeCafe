const express = require("express");
const router = express.Router();
const Reservation = require("../models/Reservation");
const { requireAdmin } = require("../middleware/adminAuth");

// GET /api/reservations (with filtering by date, timeSlot, paymentStatus) - Admin only
router.get("/", requireAdmin, async (req, res) => {
  try {
    const { date, timeSlot, paymentStatus, search } = req.query;
    const query = {};

    if (date) query.date = date;
    if (timeSlot && timeSlot !== "All") query.timeSlot = timeSlot;
    if (paymentStatus && paymentStatus !== "All") query.paymentStatus = paymentStatus;

    if (search) {
      query.$or = [
        { customerName: { $regex: search, $options: "i" } },
        { bookingCode: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const list = await Reservation.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reservations/stats (Totals, paid count, deposits collected) - Admin only
router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const totalBookings = await Reservation.countDocuments();
    const paidBookings = await Reservation.countDocuments({ paymentStatus: "PAID" });
    const pendingBookings = await Reservation.countDocuments({ paymentStatus: "PENDING" });
    const todayBookings = await Reservation.countDocuments({ date: today });

    const totalDeposit = paidBookings * 100;

    res.json({
      success: true,
      stats: {
        totalBookings,
        paidCount: paidBookings,
        pendingCount: pendingBookings,
        todayCount: todayBookings,
        totalDepositCollected: totalDeposit,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/reservations (Create new booking with ₹100 deposit)
router.post("/", async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      date,
      timeSlot,
      guests,
      seatingArea,
      specialRequests,
      paymentStatus = "PAID",
      paymentId,
      paymentMethod = "UPI",
    } = req.body;

    const codeNumber = Math.floor(10000 + Math.random() * 90000);
    const bookingCode = `LB-${codeNumber}`;

    const reservation = new Reservation({
      bookingCode,
      customerName,
      email,
      phone,
      date,
      timeSlot,
      guests,
      seatingArea,
      specialRequests,
      depositAmount: 100,
      paymentStatus,
      paymentId: paymentId || `pay_${Date.now().toString().slice(-6)}_RZP`,
      paymentMethod,
      reservationStatus: paymentStatus === "PAID" ? "CONFIRMED" : "PENDING",
    });

    const saved = await reservation.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH /api/reservations/:id/payment (Toggle Paid / Pending) - Admin only
router.patch("/:id/payment", requireAdmin, async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const updated = await Reservation.findByIdAndUpdate(
      req.params.id,
      {
        paymentStatus,
        reservationStatus: paymentStatus === "PAID" ? "CONFIRMED" : "PENDING",
      },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Reservation not found" });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH /api/reservations/:id/status - Admin only
router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    const { reservationStatus } = req.body;
    const updated = await Reservation.findByIdAndUpdate(
      req.params.id,
      { reservationStatus },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Reservation not found" });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/reservations/:id - Admin only
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await Reservation.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Reservation not found" });
    res.json({ success: true, message: "Reservation deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

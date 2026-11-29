const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    timeSlot: {
      type: String, // e.g. "05:00 PM - 06:30 PM"
      required: true,
      enum: [
        "11:00 AM - 12:30 PM",
        "01:00 PM - 02:30 PM",
        "03:00 PM - 04:30 PM",
        "05:00 PM - 06:30 PM",
        "07:00 PM - 08:30 PM",
        "09:00 PM - 10:30 PM",
      ],
      index: true,
    },
    guests: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 2,
    },
    seatingArea: {
      type: String,
      enum: ["Indoor Aesthetic", "Outdoor Canopy", "Window View", "Any Available"],
      default: "Indoor Aesthetic",
    },
    specialRequests: {
      type: String,
      trim: true,
    },
    depositAmount: {
      type: Number,
      default: 100, // Fixed ₹100 deposit
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["PAID", "PENDING", "REFUNDED"],
      default: "PAID",
      index: true,
    },
    paymentId: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: "UPI",
    },
    reservationStatus: {
      type: String,
      enum: ["CONFIRMED", "PENDING", "SEATED", "CANCELLED"],
      default: "CONFIRMED",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Reservation", reservationSchema);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const reservationsRouter = require("./routes/reservations");
const galleryRouter = require("./routes/gallery");
const menuRouter = require("./routes/menu");
const adminRouter = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// MongoDB Connection
const MONGO_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/liebe_cafe";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB successfully");
  })
  .catch((err) => {
    console.warn("MongoDB connection warning:", err.message);
  });

// API Routes
app.use("/api/admin", adminRouter);
app.use("/api/reservations", reservationsRouter);
app.use("/api/gallery", galleryRouter);
app.use("/api/menu", menuRouter);

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "Liebe Cafe Backend",
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`Liebe Cafe backend server running on port ${PORT}`);
});

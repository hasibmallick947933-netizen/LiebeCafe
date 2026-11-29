const express = require("express");
const router = express.Router();
const MenuItem = require("../models/MenuItem");
const { requireAdmin } = require("../middleware/adminAuth");

// GET /api/menu
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    const query = category && category !== "All" ? { category } : {};
    const items = await MenuItem.find(query).sort({ category: 1, price: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/menu - Admin only
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { name, category, price, description, isVeg = true, isPopular = false } = req.body;
    const item = new MenuItem({ name, category, price, description, isVeg, isPopular });
    const saved = await item.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/menu/:id - Admin only
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, message: "Menu item deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

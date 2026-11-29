const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const GalleryItem = require("../models/GalleryItem");
const { requireAdmin } = require("../middleware/adminAuth");

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max for videos/photos
});

// GET /api/gallery
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    const query = category && category !== "All" ? { category } : {};
    const items = await GalleryItem.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gallery/upload (Upload directly to Cloudinary) - Admin only
router.post("/upload", requireAdmin, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file provided" });
    }

    const { title, category, caption, type } = req.body;
    const isVideo = type === "video" || req.file.mimetype.startsWith("video");

    // Upload stream to Cloudinary
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: isVideo ? "video" : "image",
        folder: "liebe_cafe_gallery",
      },
      async (error, result) => {
        if (error) {
          return res.status(500).json({ success: false, error: error.message });
        }

        const newItem = new GalleryItem({
          type: isVideo ? "video" : "image",
          title: title || req.file.originalname,
          category: category || "Ambience",
          url: result.secure_url,
          public_id: result.public_id,
          caption: caption || title,
        });

        const saved = await newItem.save();
        res.status(201).json({ success: true, data: saved });
      }
    );

    uploadStream.end(req.file.buffer);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/gallery (Direct URL addition) - Admin only
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { title, type = "image", category = "Ambience", url, caption, featured = false } = req.body;
    if (!title || !url) {
      return res.status(400).json({ success: false, message: "Title and URL are required" });
    }

    const item = new GalleryItem({
      title,
      type,
      category,
      url,
      caption,
      featured,
    });

    const saved = await item.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/gallery/:id (Delete from DB and Cloudinary if public_id exists) - Admin only
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    if (item.public_id) {
      await cloudinary.uploader.destroy(item.public_id, {
        resource_type: item.type === "video" ? "video" : "image",
      });
    }

    await GalleryItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Gallery item removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

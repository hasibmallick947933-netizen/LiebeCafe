const mongoose = require("mongoose");

const galleryItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["image", "video"],
      required: true,
      default: "image",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Ambience", "Interior", "Exterior", "Coffee Craft", "Bakery"],
      required: true,
      default: "Ambience",
    },
    url: {
      type: String,
      required: true, // Cloudinary URL
    },
    public_id: {
      type: String, // Cloudinary public_id for easy deletion
    },
    caption: {
      type: String,
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GalleryItem", galleryItemSchema);

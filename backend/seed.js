const mongoose = require("mongoose");
require("dotenv").config();

const GalleryItem = require("./models/GalleryItem");
const MenuItem = require("./models/MenuItem");

const SEED_GALLERY = [
  {
    type: "video",
    title: "The Golden Extraction",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943645/liebe_cafe/videos/landing2.mp4",
    public_id: "liebe_cafe/videos/landing2",
    caption: "Velvety espresso meeting steamed milk in our signature swirl cup.",
    featured: true,
  },
  {
    type: "image",
    title: "Night Glow & Warm Lights",
    category: "Exterior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943550/liebe_cafe/gallery/night-exterior.png",
    public_id: "liebe_cafe/gallery/night-exterior",
    caption: "The Liebe Cafe illuminated under evening fairy lights with cozy streetfront seating.",
    featured: true,
  },
  {
    type: "video",
    title: "The Art of Slow Pour-Over",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943651/liebe_cafe/videos/landing3.mp4",
    public_id: "liebe_cafe/videos/landing3",
    caption: "Hand-blooming single estate Arabica through our custom ceramic dripper.",
    featured: true,
  },
  {
    type: "image",
    title: "Nordic Minimalist Interior",
    category: "Interior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943581/liebe_cafe/gallery/interior-seating.png",
    public_id: "liebe_cafe/gallery/interior-seating",
    caption: "Woven cane chairs, soft earthy tones, and warm natural lighting designed for comfort.",
    featured: true,
  },
  {
    type: "video",
    title: "Crafting Single-Origin Beans",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943640/liebe_cafe/videos/landing1.mp4",
    public_id: "liebe_cafe/videos/landing1",
    caption: "Carefully calibrated roast profile and bean selection for maximum aroma.",
    featured: false,
  },
  {
    type: "image",
    title: "Artisanal Pastry Counter",
    category: "Bakery",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943625/liebe_cafe/gallery/pastry-counter.png",
    public_id: "liebe_cafe/gallery/pastry-counter",
    caption: "Freshly baked croissants, cruffins, and cheesecakes made fresh each morning.",
    featured: true,
  },
  {
    type: "image",
    title: "Daytime Storefront",
    category: "Exterior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943545/liebe_cafe/gallery/front.png",
    public_id: "liebe_cafe/gallery/front",
    caption: "Our welcoming glass facade welcoming patrons in the heart of the city.",
    featured: false,
  },
  {
    type: "image",
    title: "The Outdoor Canopy",
    category: "Ambience",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943620/liebe_cafe/gallery/outdoor-canopy.png",
    public_id: "liebe_cafe/gallery/outdoor-canopy",
    caption: "Romantic patio seating shaded by a botanical canopy, ideal for late evening conversations.",
    featured: true,
  },
  {
    type: "image",
    title: "Architectural Niche Wall",
    category: "Interior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943592/liebe_cafe/gallery/interior-niche.png",
    public_id: "liebe_cafe/gallery/interior-niche",
    caption: "Sculptural arches and warm ambient wall sconces creating an intimate sanctuary.",
    featured: false,
  },
  {
    type: "image",
    title: "Terrace & Patio Overview",
    category: "Ambience",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943616/liebe_cafe/gallery/patio-overview.png",
    public_id: "liebe_cafe/gallery/patio-overview",
    caption: "Open-air breeze paired with your favorite brew and handcrafted food.",
    featured: false,
  },
];

const SEED_MENU = [
  { name: "Liebe Signature Flat White", category: "Specialty Coffee", price: 210, description: "Double shot of single-origin espresso with silky, velvety micro-foamed milk.", isVeg: true, isPopular: true },
  { name: "Classic Cappuccino", category: "Specialty Coffee", price: 190, description: "Rich espresso balanced with equal parts steamed milk and deep velvety froth.", isVeg: true },
  { name: "Pour-Over V60", category: "Specialty Coffee", price: 230, description: "Slow hand-poured single estate Arabica with clear notes of roasted almond and citrus.", isVeg: true, isPopular: true },
  { name: "Belgian Hot Chocolate", category: "Specialty Coffee", price: 240, description: "Melted 54% dark Callebaut chocolate infused in whole milk, topped with torched marshmallow.", isVeg: true, isPopular: true },
  { name: "18-Hour Steeped Cold Brew", category: "Cold Brew & Iced", price: 210, description: "Slow cold extracted Arabica blend with low acidity and deep chocolate finish.", isVeg: true, isPopular: true },
  { name: "Lotus Biscoff Frappe", category: "Cold Brew & Iced", price: 280, description: "Espresso blended with creamy Belgian Biscoff spread, crushed speculoos biscuits and whipped cream.", isVeg: true, isPopular: true },
  { name: "Uji Ceremonial Matcha Latte", category: "Matcha & Teas", price: 260, description: "First-harvest stone-ground Japanese Uji matcha whisked with oat or regular milk.", isVeg: true, isPopular: true },
  { name: "Truffle Parmesan Loaded Fries", category: "Appetizers & Bites", price: 230, description: "Golden crispy skinny fries tossed in white truffle oil, grated aged parmesan, and chives.", isVeg: true, isPopular: true },
  { name: "Liebe Darjeeling Chicken Momos", category: "Appetizers & Bites", price: 220, description: "Thin-wrapper steamed dumplings stuffed with minced organic chicken, coriander and fiery smoked chili dip.", isVeg: false, isPopular: true },
  { name: "Liebe Crunch Chicken Brioche Burger", category: "Burgers & Sandwiches", price: 320, description: "Buttermilk marinated crispy fried chicken, homemade pickled jalapeño slaw, smoked paprika aioli.", isVeg: false, isPopular: true },
  { name: "Classic Neapolitan Margherita", category: "Pizza & Pasta", price: 380, description: "San Marzano tomato sugo, fresh Fior di Latte mozzarella, fragrant sweet basil, and extra virgin olive oil.", isVeg: true, isPopular: true },
  { name: "Truffle Wild Mushroom Fettuccine", category: "Pizza & Pasta", price: 390, description: "Hand-rolled ribbon pasta in a velvety roasted garlic parmesan cream with sautéed shiitake and button mushrooms.", isVeg: true, isPopular: true },
  { name: "Liebe Espresso Tiramisu", category: "Desserts & Bakery", price: 260, description: "Savoiardi ladyfingers soaked in Liebe single-origin espresso and dark rum essence, layered with light mascarpone.", isVeg: true, isPopular: true },
  { name: "Burnt Basque Cheesecake", category: "Desserts & Bakery", price: 250, description: "Caramelized crust with a gooey, velvety molten center made from Philadelphia cream cheese.", isVeg: true, isPopular: true },
];

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI not set");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany(SEED_GALLERY);
    console.log(`Seeded ${SEED_GALLERY.length} gallery items.`);
  } else {
    console.log("Gallery collection already populated; skipping.");
  }

  if ((await MenuItem.countDocuments()) === 0) {
    await MenuItem.insertMany(SEED_MENU);
    console.log(`Seeded ${SEED_MENU.length} menu items.`);
  } else {
    console.log("Menu collection already populated; skipping.");
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

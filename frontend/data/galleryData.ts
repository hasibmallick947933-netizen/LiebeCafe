export interface GalleryItem {
  id: string;
  type: "image" | "video";
  title: string;
  category: "Ambience" | "Interior" | "Exterior" | "Coffee Craft" | "Bakery";
  url: string;
  caption: string;
  featured?: boolean;
}

export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g-1",
    type: "video",
    title: "The Golden Extraction",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943645/liebe_cafe/videos/landing2.mp4",
    caption: "Velvety espresso meeting steamed milk in our signature swirl cup.",
    featured: true,
  },
  {
    id: "g-2",
    type: "image",
    title: "Night Glow & Warm Lights",
    category: "Exterior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943550/liebe_cafe/gallery/night-exterior.png",
    caption: "The Liebe Cafe illuminated under evening fairy lights with cozy streetfront seating.",
    featured: true,
  },
  {
    id: "g-3",
    type: "video",
    title: "The Art of Slow Pour-Over",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943651/liebe_cafe/videos/landing3.mp4",
    caption: "Hand-blooming single estate Arabica through our custom ceramic dripper.",
    featured: true,
  },
  {
    id: "g-4",
    type: "image",
    title: "Nordic Minimalist Interior",
    category: "Interior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943581/liebe_cafe/gallery/interior-seating.png",
    caption: "Woven cane chairs, soft earthy tones, and warm natural lighting designed for comfort.",
    featured: true,
  },
  {
    id: "g-5",
    type: "video",
    title: "Crafting Single-Origin Beans",
    category: "Coffee Craft",
    url: "https://res.cloudinary.com/ppcahncd/video/upload/v1795943640/liebe_cafe/videos/landing1.mp4",
    caption: "Carefully calibrated roast profile and bean selection for maximum aroma.",
  },
  {
    id: "g-6",
    type: "image",
    title: "Artisanal Pastry Counter",
    category: "Bakery",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943625/liebe_cafe/gallery/pastry-counter.png",
    caption: "Freshly baked croissants, cruffins, and cheesecakes made fresh each morning.",
    featured: true,
  },
  {
    id: "g-7",
    type: "image",
    title: "Daytime Storefront",
    category: "Exterior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943545/liebe_cafe/gallery/front.png",
    caption: "Our welcoming glass facade welcoming patrons in the heart of the city.",
  },
  {
    id: "g-8",
    type: "image",
    title: "The Outdoor Canopy",
    category: "Ambience",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943620/liebe_cafe/gallery/outdoor-canopy.png",
    caption: "Romantic patio seating shaded by a botanical canopy, ideal for late evening conversations.",
    featured: true,
  },
  {
    id: "g-9",
    type: "image",
    title: "Architectural Niche Wall",
    category: "Interior",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943592/liebe_cafe/gallery/interior-niche.png",
    caption: "Sculptural arches and warm ambient wall sconces creating an intimate sanctuary.",
  },
  {
    id: "g-10",
    type: "image",
    title: "Terrace & Patio Overview",
    category: "Ambience",
    url: "https://res.cloudinary.com/ppcahncd/image/upload/f_auto,q_auto/v1795943616/liebe_cafe/gallery/patio-overview.png",
    caption: "Open-air breeze paired with your favorite brew and handcrafted food.",
  },
];

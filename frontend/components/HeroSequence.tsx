"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowDown,
  Calendar,
  MapPin,
  Clock,
  RotateCcw,
} from "lucide-react";

interface VideoScene {
  id: number;
  step: string;
  folder: string;
  frameCount: number;
  bgColor: string;
  headline: string[];
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  layout: "classic" | "pour" | "latte";
}

interface StoreSlide {
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

// Sequence order:
// 1 -> seq1 (landing1.mp4: Beans & Grind)
// 2 -> seq2 (landing3.mp4: Hand Pour-Over)
// 3 -> seq3 (landing2.mp4: Coffee & Milk Swirl)
const VIDEO_SCENES: VideoScene[] = [
  {
    id: 1,
    step: "1",
    folder: "/frames/seq1",
    frameCount: 94,
    bgColor: "#EFE5D1",
    headline: ["WAKE", "THE", "BEANS"],
    eyebrow: "SINGLE ESTATE ARABICA",
    title: "Speciality Coffee",
    description:
      "Hand-sorted single origin cherries roasted in micro-batches, releasing rich dark cocoa and roasted hazelnut aromatics into every grind.",
    ctaLabel: "Find More",
    ctaHref: "/menu",
    secondaryLabel: "Explore Menu",
    secondaryHref: "/menu",
    layout: "classic",
  },
  {
    id: 2,
    step: "2",
    folder: "/frames/seq2",
    frameCount: 94,
    bgColor: "#EAD9BB",
    headline: ["LET", "IT", "BLOOM"],
    eyebrow: "HAND POUR-OVER CRAFT",
    title: "Slow Extraction",
    description:
      "Pure spring water poured in gentle concentric spirals from a gooseneck kettle—unlocking floral jasmine and clean stone-fruit clarity.",
    ctaLabel: "Reserve Table • ₹100",
    ctaHref: "/reserve",
    secondaryLabel: "View Gallery",
    secondaryHref: "/gallery",
    layout: "pour",
  },
  {
    id: 3,
    step: "3",
    folder: "/frames/seq3",
    frameCount: 96,
    bgColor: "#E5D7BF",
    headline: ["MAKE", "TIME", "TASTE"],
    eyebrow: "VELVET SWIRL",
    title: "Signature Latte",
    description:
      "Freshly pulled 9-bar espresso meeting 65°C micro-textured milk in a velvety golden swirl. Made unhurried, enjoyed together at Liebe Cafe.",
    ctaLabel: "Book a Table • ₹100",
    ctaHref: "/reserve",
    secondaryLabel: "See Full Menu",
    secondaryHref: "/menu",
    layout: "latte",
  },
];

// All 5 uploaded store photographs as scroll-driven horizontal slides
const STORE_SLIDES: StoreSlide[] = [
  {
    step: "01",
    label: "Storefront",
    title: "Warm Night Facade",
    subtitle: "The Liebe Cafe • Glowing Signage",
    description:
      "Step under the warm glow of our fairy-lit facade and glass doors opening into an intimate coffee sanctuary.",
    image: "/images/walkthrough/slide-1-front.jpg",
  },
  {
    step: "02",
    label: "Brew Bar",
    title: "Espresso & Pastry Counter",
    subtitle: "Handcrafted Fresh Daily",
    description:
      "Watch our baristas pull velvety 9-bar shots beside our chilled display of fresh brownies, croissants, and cheesecakes.",
    image: "/images/walkthrough/slide-2-counter.jpg",
  },
  {
    step: "03",
    label: "Patio",
    title: "Under the String Lights",
    subtitle: "Open-Air Evening Dining",
    description:
      "Unhurried conversations outdoors beneath canopies of warm lights, ideal for golden-hour coffee and late dinners.",
    image: "/images/walkthrough/slide-3-patio.jpg",
  },
  {
    step: "04",
    label: "Ambience",
    title: "Streetfront Gathering",
    subtitle: "Vibrant & Welcoming",
    description:
      "Lively indoor energy spilling gently onto cobblestone outdoor tables where friends gather over pour-overs and bites.",
    image: "/images/walkthrough/slide-4-evening.jpg",
  },
  {
    step: "05",
    label: "Lounge",
    title: "Woven Cane & Window Seats",
    subtitle: "Nordic Minimalist Interior",
    description:
      "Warm teak wood tables, woven cane chairs, and sun-washed window counter seats crafted for pure comfort.",
    image: "/images/walkthrough/slide-5-interior.jpg",
  },
];

function padFrame(n: number) {
  return String(n).padStart(3, "0");
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number
) {
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const scale = Math.max(cw / iw, ch / ih);
  const nw = iw * scale;
  const nh = ih * scale;
  const x = (cw - nw) / 2;
  const y = (ch - nh) / 2;
  ctx.drawImage(img, x, y, nw, nh);
}

export default function HeroSequence() {
  const [activeNavIdx, setActiveNavIdx] = useState(0); // 0, 1, 2 = videos, 3 = store walkthrough
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [sceneProgressUI, setSceneProgressUI] = useState<number[]>([0, 0, 0]);
  const [walkProgressUI, setWalkProgressUI] = useState(0);

  const sceneTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const walkthroughTrackRef = useRef<HTMLDivElement | null>(null);
  const slideTrackRef = useRef<HTMLDivElement | null>(null);

  // Preloaded images per scene: framesRef.current[sceneIdx][frameIdx]
  const framesRef = useRef<HTMLImageElement[][]>([[], [], []]);
  // Target & lerped normalized progress per scene [0..1]
  const targetSceneProg = useRef<number[]>([0, 0, 0]);
  const currentSceneProg = useRef<number[]>([0, 0, 0]);
  const lastDrawnFrame = useRef<number[]>([-1, -1, -1]);

  // Target & lerped walkthrough horizontal progress [0..1]
  const targetWalkProg = useRef(0);
  const currentWalkProg = useRef(0);

  // Preload all frames cleanly (Scene 1 prioritized immediately)
  useEffect(() => {
    let cancelled = false;

    const preloadScene = (sceneIdx: number) => {
      const scene = VIDEO_SCENES[sceneIdx];
      const arr: HTMLImageElement[] = new Array(scene.frameCount);
      framesRef.current[sceneIdx] = arr;

      for (let i = 1; i <= scene.frameCount; i++) {
        const img = new Image();
        img.src = `${scene.folder}/frame_${padFrame(i)}.jpg`;
        img.onload = () => {
          if (cancelled) return;
          // Draw first frame immediately once loaded
          if (i === 1 && lastDrawnFrame.current[sceneIdx] <= 0) {
            const canvas = canvasRefs.current[sceneIdx];
            if (canvas) {
              const ctx = canvas.getContext("2d");
              if (ctx) {
                drawCover(ctx, img, canvas.width, canvas.height);
                lastDrawnFrame.current[sceneIdx] = 0;
              }
            }
          }
        };
        arr[i - 1] = img;
      }
    };

    // Load Scene 1 immediately, then Scenes 2 & 3 right after
    preloadScene(0);
    const t = setTimeout(() => {
      if (!cancelled) {
        preloadScene(1);
        preloadScene(2);
      }
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  // Size canvases cleanly for Retina / DPR
  useEffect(() => {
    const updateCanvasSizes = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);

      canvasRefs.current.forEach((canvas, idx) => {
        if (!canvas) return;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          const drawn = Math.max(0, lastDrawnFrame.current[idx]);
          const img = framesRef.current[idx]?.[drawn];
          if (img && img.complete && img.naturalWidth > 0) {
            const ctx = canvas.getContext("2d");
            if (ctx) drawCover(ctx, img, w, h);
          }
        }
      });
    };

    updateCanvasSizes();
    window.addEventListener("resize", updateCanvasSizes);
    return () => window.removeEventListener("resize", updateCanvasSizes);
  }, []);

  // Compute scroll targets & run 60fps lerped animation loop
  useEffect(() => {
    let rafId = 0;
    let uiTick = 0;

    const computeScrollTargets = () => {
      const vh = window.innerHeight || 1;
      let currentActive = 0;

      VIDEO_SCENES.forEach((_, idx) => {
        const track = sceneTrackRefs.current[idx];
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const raw = -rect.top / scrollable;
        const clamped = Math.max(0, Math.min(1, raw));
        targetSceneProg.current[idx] = clamped;

        if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.45) {
          currentActive = idx;
        }
      });

      const walkEl = walkthroughTrackRef.current;
      if (walkEl) {
        const rect = walkEl.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const raw = -rect.top / scrollable;
        targetWalkProg.current = Math.max(0, Math.min(1, raw));

        if (rect.top <= vh * 0.45) {
          currentActive = VIDEO_SCENES.length;
        }
      }

      setActiveNavIdx((prev) => (prev !== currentActive ? currentActive : prev));
    };

    const tick = () => {
      computeScrollTargets();

      // Lerp & draw video scene frames smoothly
      VIDEO_SCENES.forEach((scene, idx) => {
        const diff =
          targetSceneProg.current[idx] - currentSceneProg.current[idx];
        if (Math.abs(diff) > 0.0005) {
          currentSceneProg.current[idx] += diff * 0.16;
        } else {
          currentSceneProg.current[idx] = targetSceneProg.current[idx];
        }

        const frameIdx = Math.min(
          scene.frameCount - 1,
          Math.max(
            0,
            Math.round(currentSceneProg.current[idx] * (scene.frameCount - 1))
          )
        );

        if (frameIdx !== lastDrawnFrame.current[idx]) {
          const img = framesRef.current[idx]?.[frameIdx];
          const canvas = canvasRefs.current[idx];
          if (img && img.complete && img.naturalWidth > 0 && canvas) {
            const ctx = canvas.getContext("2d");
            if (ctx) {
              drawCover(ctx, img, canvas.width, canvas.height);
              lastDrawnFrame.current[idx] = frameIdx;
            }
          }
        }
      });

      // Lerp horizontal slide walkthrough track directly in DOM for 60fps smoothness
      const walkDiff = targetWalkProg.current - currentWalkProg.current;
      if (Math.abs(walkDiff) > 0.0003) {
        currentWalkProg.current += walkDiff * 0.14;
      } else {
        currentWalkProg.current = targetWalkProg.current;
      }

      if (slideTrackRef.current) {
        const trackEl = slideTrackRef.current;
        const maxShift = Math.max(0, trackEl.scrollWidth - window.innerWidth);
        const shiftPx = currentWalkProg.current * maxShift;
        trackEl.style.transform = `translate3d(-${shiftPx}px, 0, 0)`;
      }

      // Throttle subtle progress-bar UI updates slightly so React doesn't over-render
      uiTick++;
      if (uiTick % 3 === 0) {
        setSceneProgressUI([...currentSceneProg.current]);
        setWalkProgressUI(currentWalkProg.current);
        const slideIdx = Math.min(
          STORE_SLIDES.length - 1,
          Math.round(currentWalkProg.current * (STORE_SLIDES.length - 1))
        );
        setActiveSlideIdx((prev) => (prev !== slideIdx ? slideIdx : prev));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const scrollToSection = useCallback((idx: number) => {
    const targetEl =
      idx < VIDEO_SCENES.length
        ? sceneTrackRefs.current[idx]
        : walkthroughTrackRef.current;
    if (targetEl) {
      const top =
        targetEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const scrollToSlide = useCallback((slideIdx: number) => {
    const walkEl = walkthroughTrackRef.current;
    if (!walkEl) return;
    const vh = window.innerHeight || 1;
    const scrollable = Math.max(1, walkEl.offsetHeight - vh);
    const startTop = walkEl.getBoundingClientRect().top + window.scrollY;
    const fraction = slideIdx / (STORE_SLIDES.length - 1);
    window.scrollTo({
      top: startTop + fraction * scrollable,
      behavior: "smooth",
    });
  }, []);

  return (
    <div className="relative w-full bg-[#EFE5D1]">
      {/* ───────── FIRST 3 PAGES: SCROLL-DRIVEN CANVAS VIDEO SCENES ───────── */}
      {VIDEO_SCENES.map((scene, idx) => {
        const prog = sceneProgressUI[idx] || 0;
        const isCurrent = activeNavIdx === idx;

        return (
          <div
            key={scene.id}
            ref={(el) => {
              sceneTrackRefs.current[idx] = el;
            }}
            style={{ backgroundColor: scene.bgColor }}
            className="relative h-[220vh] w-full"
          >
            {/* Sticky Full-Screen Canvas Stage */}
            <section className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
              <canvas
                ref={(el) => {
                  canvasRefs.current[idx] = el;
                }}
                className="absolute inset-0 w-full h-full block"
              />

              {/* Subtle edge legibility washes */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#EFE5D1]/70 via-transparent to-[#EFE5D1]/65 lg:from-[#EFE5D1]/25 lg:via-transparent lg:to-[#EFE5D1]/25 pointer-events-none" />
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#EFE5D1]/45 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EFE5D1]/50 to-transparent pointer-events-none" />

              {/* Overlaid Minimal Typography & Buttons */}
              <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 h-full pt-24 pb-10 flex flex-col justify-between">
                <div
                  className={`my-auto grid grid-cols-12 gap-6 items-center ${
                    scene.layout === "latte" ? "lg:items-end lg:pb-8" : ""
                  }`}
                >
                  {/* LEFT COLUMN: Giant Headline */}
                  <div
                    style={{
                      transform: `translate3d(0, ${Math.round((0.5 - prog) * -28)}px, 0)`,
                    }}
                    className="col-span-12 lg:col-span-5 flex flex-col justify-center transition-opacity duration-500"
                  >
                    <div className="space-y-0">
                      {scene.headline.map((word, wIdx) => (
                        <h1
                          key={word + wIdx}
                          className="font-display font-black text-[clamp(3.1rem,6.8vw,6.8rem)] leading-[0.88] tracking-tight text-[#1A1A1A] select-none drop-shadow-[0_1px_1px_rgba(240,235,227,0.85)]"
                        >
                          {word}
                        </h1>
                      ))}
                    </div>

                    <div className="mt-8 sm:mt-10 flex items-center gap-5">
                      <Link
                        href={scene.secondaryHref}
                        className="inline-flex items-center gap-2 text-[13px] font-body font-medium text-[#3D2B1F] hover:text-[#1A1A1A] underline underline-offset-4 decoration-[#3D2B1F]/40 hover:decoration-[#1A1A1A] transition-all group"
                      >
                        <span>{scene.secondaryLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>

                      <Link
                        href="/reserve"
                        className="inline-flex items-center gap-1.5 text-[12px] font-mono uppercase tracking-wider text-[#1A1A1A] bg-[#F5EFE6]/85 backdrop-blur-sm px-3.5 py-1.5 rounded-full border border-[#1A1A1A]/15 hover:bg-[#1A1A1A] hover:text-[#F5EFE6] transition-colors"
                      >
                        <Calendar className="w-3 h-3" />
                        <span>Book Slot ₹100</span>
                      </Link>
                    </div>
                  </div>

                  <div className="hidden lg:block lg:col-span-3" />

                  {/* RIGHT COLUMN: Step Info Card */}
                  <div
                    style={{
                      transform: `translate3d(0, ${Math.round((0.5 - prog) * 24)}px, 0)`,
                    }}
                    className={`col-span-12 lg:col-span-4 flex flex-col ${
                      scene.layout === "pour"
                        ? "lg:self-end lg:pb-6"
                        : "justify-center"
                    } lg:pl-6 transition-opacity duration-500`}
                  >
                    <div className="p-5 sm:p-6 lg:p-0 rounded-2xl bg-[#F5EFE6]/75 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border border-[#1A1A1A]/10 lg:border-none max-w-sm">
                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="text-[44px] sm:text-[56px] font-display font-normal leading-none text-[#1A1A1A]/75">
                          {scene.step}
                        </span>
                        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#5C554E]">
                          {scene.eyebrow}
                        </span>
                      </div>

                      <h2 className="text-[22px] sm:text-[26px] font-display font-bold text-[#1A1A1A] leading-tight mb-2.5">
                        {scene.title}
                      </h2>

                      <p className="text-[13px] font-body text-[#3D2B1F]/90 leading-relaxed mb-6">
                        {scene.description}
                      </p>

                      <Link
                        href={scene.ctaHref}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[12px] font-body font-semibold tracking-wide bg-[#1A1A1A] text-[#F5EFE6] hover:bg-[#3D2B1F] shadow-md transition-all duration-300"
                      >
                        <span>{scene.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Bottom Scroll Progress Bar */}
                <div className="flex items-center justify-between text-[11px] font-mono text-[#3D2B1F]">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">0{idx + 1} / 04</span>
                    <div className="w-28 sm:w-40 h-[2px] bg-[#1A1A1A]/15 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1A1A1A]"
                        style={{ width: `${Math.round(prog * 100)}%` }}
                      />
                    </div>
                    <span className="hidden sm:inline text-[#5C554E]">
                      Scroll to scrub
                    </span>
                  </div>

                  <button
                    onClick={() => scrollToSection(idx + 1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5EFE6]/80 backdrop-blur-sm border border-[#1A1A1A]/10 hover:bg-[#1A1A1A] hover:text-[#F5EFE6] transition-colors"
                  >
                    <span>
                      {idx < VIDEO_SCENES.length - 1
                        ? "Keep Scrolling"
                        : "Store Slides Below"}
                    </span>
                    <ArrowDown className="w-3 h-3 animate-bounce" />
                  </button>
                </div>
              </div>

              {/* Subtle border separating scenes visually */}
              {isCurrent && (
                <div className="sr-only">
                  Active scroll scene {idx + 1}
                </div>
              )}
            </section>
          </div>
        );
      })}

      {/* ───────── SECTION 4: SCROLL-DRIVEN 5-PHOTO SLIDE WALKTHROUGH ───────── */}
      <div
        ref={walkthroughTrackRef}
        className="relative h-[460vh] w-full bg-[#F0EBE3]"
      >
        <section className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-24 pb-8">
          {/* Top Walkthrough Header */}
          <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-[36px] sm:text-[42px] font-display font-normal leading-none text-[#1A1A1A]/75">
                  4
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#5C554E]">
                  SCROLL-DRIVEN STORE WALKTHROUGH
                </span>
              </div>
              <h2 className="font-display font-black text-3xl sm:text-5xl tracking-tight text-[#1A1A1A]">
                STEP INSIDE{" "}
                <span className="italic font-bold text-[#3D2B1F]">
                  The Liebe Cafe
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[12px] font-body text-[#5C554E]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8A6D3B]" />
                Central Avenue, Ground Floor
              </span>
              <span className="text-[#1A1A1A]/20">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8A6D3B]" />
                11 AM – 11 PM
              </span>
              <Link
                href="/reserve"
                className="ml-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6] hover:bg-[#3D2B1F] transition-colors"
              >
                <Calendar className="w-3 h-3 text-[#D4B882]" />
                <span>Book Table • ₹100</span>
              </Link>
            </div>
          </div>

          {/* Horizontal Scroll-Driven Slide Track */}
          <div className="my-auto w-full overflow-hidden py-4">
            <div
              ref={slideTrackRef}
              className="flex items-center gap-6 sm:gap-10 px-6 sm:px-10 lg:px-14 w-max will-change-transform"
            >
              {STORE_SLIDES.map((slide, sIdx) => {
                const isFocused = sIdx === activeSlideIdx;
                return (
                  <article
                    key={slide.step}
                    onClick={() => scrollToSlide(sIdx)}
                    className={`cursor-pointer w-[84vw] sm:w-[62vw] lg:w-[46vw] shrink-0 transition-all duration-500 ${
                      isFocused ? "opacity-100 scale-100" : "opacity-75 scale-[0.97]"
                    }`}
                  >
                    <div className="relative rounded-[2rem] overflow-hidden bg-[#1A1A1A] border border-[#1A1A1A]/10 shadow-2xl shadow-[#3D2B1F]/15 aspect-[16/10] sm:aspect-[16/10] max-h-[54vh]">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

                      {/* Slide Number Pill */}
                      <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F5EFE6]/90 backdrop-blur-md text-[10px] font-mono uppercase tracking-widest text-[#1A1A1A] font-semibold">
                        {slide.step} / 0{STORE_SLIDES.length} · {slide.label}
                      </div>

                      {/* Overlay Copy */}
                      <div className="absolute bottom-5 left-5 right-5 text-white space-y-1">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-[#E7C7A4]">
                          {slide.subtitle}
                        </div>
                        <h3 className="text-xl sm:text-2xl font-display font-bold">
                          {slide.title}
                        </h3>
                        <p className="text-[12px] font-body text-white/85 line-clamp-2 max-w-lg">
                          {slide.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Final End Card inside Slide Track */}
              <div className="w-[82vw] sm:w-[48vw] lg:w-[34vw] shrink-0 pr-6">
                <div className="h-full max-h-[54vh] aspect-[16/10] sm:aspect-auto sm:h-[48vh] rounded-[2rem] bg-[#E8E0D4] border border-[#1A1A1A]/15 p-8 flex flex-col justify-between shadow-xl">
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#8A6D3B] font-semibold">
                      YOUR TABLE AWAITS
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#1A1A1A] leading-tight">
                      Save Your Seat for{" "}
                      <span className="italic text-[#3D2B1F]">₹100</span>
                    </h3>
                    <p className="text-[13px] font-body text-[#5C554E] leading-relaxed">
                      Choose your preferred 90-minute time slot indoors or under
                      our fairy-lit patio. Your ₹100 deposit is deducted from
                      your bill.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4">
                    <Link
                      href="/reserve"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-[12px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6] hover:bg-[#3D2B1F] transition-colors"
                    >
                      <span>Reserve Table</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href="/menu"
                      className="px-5 py-3 rounded-full text-[12px] font-body font-medium border border-[#1A1A1A]/20 text-[#1A1A1A] hover:bg-[#1A1A1A]/5 transition-colors"
                    >
                      View Menu
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Slide Progress & Controls */}
          <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-[#5C554E]">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="font-semibold text-[#1A1A1A] shrink-0">
                04 / 04 · SLIDE 0{activeSlideIdx + 1} / 0{STORE_SLIDES.length}
              </span>
              <div className="flex-1 sm:w-48 h-[2px] bg-[#1A1A1A]/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1A1A1A]"
                  style={{ width: `${Math.round(walkProgressUI * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto max-w-full">
              {STORE_SLIDES.map((s, sIdx) => (
                <button
                  key={s.step}
                  onClick={() => scrollToSlide(sIdx)}
                  className={`px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
                    activeSlideIdx === sIdx
                      ? "bg-[#1A1A1A] text-[#F5EFE6] font-semibold"
                      : "bg-[#E8E0D4] text-[#5C554E] hover:text-[#1A1A1A]"
                  }`}
                >
                  {s.step} {s.label}
                </button>
              ))}

              <button
                onClick={() => scrollToSection(0)}
                className="ml-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E8E0D4] border border-[#1A1A1A]/15 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F5EFE6] transition-colors shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Top</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Right-Edge Scroll Chapter Dots (01..04) */}
      <div className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-3">
        {[
          { step: "1", label: "Beans" },
          { step: "2", label: "Bloom" },
          { step: "3", label: "Latte" },
          { step: "4", label: "Slides" },
        ].map((item, idx) => {
          const isCurrent = idx === activeNavIdx;
          return (
            <button
              key={item.step}
              onClick={() => scrollToSection(idx)}
              title={`0${item.step}: ${item.label}`}
              className="group flex items-center gap-2 focus:outline-none"
            >
              <span
                className={`text-[10px] font-mono transition-opacity hidden sm:inline ${
                  isCurrent
                    ? "opacity-100 text-[#1A1A1A] font-bold"
                    : "opacity-0 group-hover:opacity-70 text-[#5C554E]"
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "w-2.5 h-7 bg-[#1A1A1A]"
                    : "w-2 h-2 bg-[#1A1A1A]/25 group-hover:bg-[#1A1A1A]/60"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

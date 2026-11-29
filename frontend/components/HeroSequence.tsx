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
  mobileFocalX: number; // 0.5 centered, >0.5 shifts view slightly right for spout/kettle
}

interface StoreSlide {
  step: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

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
    mobileFocalX: 0.5,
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
    mobileFocalX: 0.57,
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
    mobileFocalX: 0.5,
  },
];

const TOTAL_FRAMES = VIDEO_SCENES.reduce((sum, s) => sum + s.frameCount, 0);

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

function drawFullCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
  focalX = 0.5,
  alpha = 1
) {
  const iw = img.naturalWidth || 1280;
  const ih = img.naturalHeight || 720;
  const scale = Math.max(cw / iw, ch / ih);
  const nw = iw * scale;
  const nh = ih * scale;
  const overflowX = Math.max(0, nw - cw);
  const x = -overflowX * focalX;
  const y = (ch - nh) / 2;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, nw, nh);
  ctx.restore();
}

// Resolve a global normalized scroll progress [0..1] across all 3 consecutive videos into scene index + frame + optional crossfade
function resolveContinuousFrame(
  progress: number,
  framesAll: HTMLImageElement[][]
) {
  const clamped = Math.max(0, Math.min(0.99999, progress));
  const globalFloat = clamped * (TOTAL_FRAMES - 1);

  let offset = 0;
  for (let s = 0; s < VIDEO_SCENES.length; s++) {
    const len = VIDEO_SCENES[s].frameCount;
    if (globalFloat < offset + len || s === VIDEO_SCENES.length - 1) {
      const localFloat = globalFloat - offset;
      const frameIdx = Math.min(len - 1, Math.max(0, Math.round(localFloat)));
      const img = framesAll[s]?.[frameIdx];

      // Smooth 5-frame crossfade right at the seam into next video
      let nextImg: HTMLImageElement | null = null;
      let blend = 0;
      let nextFocalX = 0.5;
      if (s < VIDEO_SCENES.length - 1 && localFloat > len - 6) {
        blend = Math.max(0, Math.min(1, (localFloat - (len - 6)) / 6));
        nextImg = framesAll[s + 1]?.[0] || null;
        nextFocalX = VIDEO_SCENES[s + 1].mobileFocalX;
      }

      return {
        sceneIdx: s,
        frameIdx,
        img,
        focalX: VIDEO_SCENES[s].mobileFocalX,
        nextImg,
        blend,
        nextFocalX,
      };
    }
    offset += len;
  }

  return {
    sceneIdx: 0,
    frameIdx: 0,
    img: framesAll[0]?.[0],
    focalX: 0.5,
    nextImg: null,
    blend: 0,
    nextFocalX: 0.5,
  };
}

export default function HeroSequence() {
  // Desktop state
  const [activeNavIdx, setActiveNavIdx] = useState(0);
  const [sceneProgressUI, setSceneProgressUI] = useState<number[]>([0, 0, 0]);

  // Shared Walkthrough state
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [walkProgressUI, setWalkProgressUI] = useState(0);

  // Mobile unified continuous film state
  const [mobileSceneIdx, setMobileSceneIdx] = useState(0);
  const [mobileFilmProgUI, setMobileFilmProgUI] = useState(0);

  // Desktop refs
  const sceneTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const targetSceneProg = useRef<number[]>([0, 0, 0]);
  const currentSceneProg = useRef<number[]>([0, 0, 0]);
  const lastDrawnFrame = useRef<number[]>([-1, -1, -1]);

  // Mobile unified refs
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetMobileProg = useRef(0);
  const currentMobileProg = useRef(0);
  const lastDrawnMobileKey = useRef<string>("");

  // Walkthrough refs (shared track, responsive inside)
  const walkthroughTrackRef = useRef<HTMLDivElement | null>(null);
  const slideTrackRef = useRef<HTMLDivElement | null>(null);
  const targetWalkProg = useRef(0);
  const currentWalkProg = useRef(0);

  // Shared single-fetch preloaded frame arrays
  const framesRef = useRef<HTMLImageElement[][]>([[], [], []]);

  // Preload frames ONCE cleanly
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
          if (i === 1) {
            // Paint desktop canvas immediately
            if (lastDrawnFrame.current[sceneIdx] <= 0) {
              const canvas = canvasRefs.current[sceneIdx];
              if (canvas && canvas.width > 0) {
                const ctx = canvas.getContext("2d");
                if (ctx) {
                  drawFullCover(ctx, img, canvas.width, canvas.height, 0.5, 1);
                  lastDrawnFrame.current[sceneIdx] = 0;
                }
              }
            }
            // Paint mobile unified canvas immediately on frame 1 of scene 0
            if (sceneIdx === 0 && lastDrawnMobileKey.current === "") {
              const mCanvas = mobileCanvasRef.current;
              if (mCanvas && mCanvas.width > 0) {
                const ctx = mCanvas.getContext("2d");
                if (ctx) {
                  drawFullCover(
                    ctx,
                    img,
                    mCanvas.width,
                    mCanvas.height,
                    VIDEO_SCENES[0].mobileFocalX,
                    1
                  );
                  lastDrawnMobileKey.current = "0-0-0";
                }
              }
            }
          }
        };
        arr[i - 1] = img;
      }
    };

    preloadScene(0);
    const t = setTimeout(() => {
      if (!cancelled) {
        preloadScene(1);
        preloadScene(2);
      }
    }, 100);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  // Size both desktop & mobile canvases sharply for device DPR
  useEffect(() => {
    const updateCanvasSizes = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);

      // Mobile unified canvas
      const mCanvas = mobileCanvasRef.current;
      if (mCanvas && (mCanvas.width !== w || mCanvas.height !== h)) {
        mCanvas.width = w;
        mCanvas.height = h;
        lastDrawnMobileKey.current = "";
      }

      // Desktop canvases
      canvasRefs.current.forEach((canvas, idx) => {
        if (!canvas) return;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          const drawn = Math.max(0, lastDrawnFrame.current[idx]);
          const img = framesRef.current[idx]?.[drawn];
          if (img && img.complete && img.naturalWidth > 0) {
            const ctx = canvas.getContext("2d");
            if (ctx) drawFullCover(ctx, img, w, h, 0.5, 1);
          }
        }
      });
    };

    updateCanvasSizes();
    window.addEventListener("resize", updateCanvasSizes);
    window.addEventListener("orientationchange", updateCanvasSizes);
    return () => {
      window.removeEventListener("resize", updateCanvasSizes);
      window.removeEventListener("orientationchange", updateCanvasSizes);
    };
  }, []);

  // Unified 60fps scroll animation loop (routes between Mobile continuous film vs Desktop 3 scenes)
  useEffect(() => {
    let rafId = 0;
    let uiTick = 0;

    const tick = () => {
      const vh = window.innerHeight || 1;
      const isMobile = window.innerWidth < 1024;

      if (isMobile) {
        // ─── MOBILE: Single continuous 3-video film track ───
        const mTrack = mobileTrackRef.current;
        if (mTrack) {
          const rect = mTrack.getBoundingClientRect();
          const scrollable = Math.max(1, rect.height - vh);
          targetMobileProg.current = Math.max(
            0,
            Math.min(1, -rect.top / scrollable)
          );
        }

        const diff = targetMobileProg.current - currentMobileProg.current;
        if (Math.abs(diff) > 0.0004) {
          currentMobileProg.current += diff * 0.16;
        } else {
          currentMobileProg.current = targetMobileProg.current;
        }

        const resolved = resolveContinuousFrame(
          currentMobileProg.current,
          framesRef.current
        );
        const drawKey = `${resolved.sceneIdx}-${resolved.frameIdx}-${Math.round(resolved.blend * 10)}`;

        if (drawKey !== lastDrawnMobileKey.current) {
          const mCanvas = mobileCanvasRef.current;
          const img = resolved.img;
          if (mCanvas && img && img.complete && img.naturalWidth > 0) {
            const ctx = mCanvas.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, mCanvas.width, mCanvas.height);
              drawFullCover(
                ctx,
                img,
                mCanvas.width,
                mCanvas.height,
                resolved.focalX,
                1
              );
              if (
                resolved.blend > 0 &&
                resolved.nextImg &&
                resolved.nextImg.complete &&
                resolved.nextImg.naturalWidth > 0
              ) {
                drawFullCover(
                  ctx,
                  resolved.nextImg,
                  mCanvas.width,
                  mCanvas.height,
                  resolved.nextFocalX,
                  resolved.blend
                );
              }
              lastDrawnMobileKey.current = drawKey;
            }
          }
        }

        if (uiTick % 3 === 0) {
          setMobileSceneIdx((prev) =>
            prev !== resolved.sceneIdx ? resolved.sceneIdx : prev
          );
          setMobileFilmProgUI(currentMobileProg.current);
        }
      } else {
        // ─── DESKTOP / LAPTOP: Unchanged 3 full scenes ───
        let currentActive = 0;

        VIDEO_SCENES.forEach((_, idx) => {
          const track = sceneTrackRefs.current[idx];
          if (!track) return;
          const rect = track.getBoundingClientRect();
          const scrollable = Math.max(1, rect.height - vh);
          targetSceneProg.current[idx] = Math.max(
            0,
            Math.min(1, -rect.top / scrollable)
          );

          if (rect.top <= vh * 0.45 && rect.bottom >= vh * 0.45) {
            currentActive = idx;
          }
        });

        const walkElCheck = walkthroughTrackRef.current;
        if (walkElCheck && walkElCheck.getBoundingClientRect().top <= vh * 0.45) {
          currentActive = VIDEO_SCENES.length;
        }

        setActiveNavIdx((prev) =>
          prev !== currentActive ? currentActive : prev
        );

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
                drawFullCover(ctx, img, canvas.width, canvas.height, 0.5, 1);
                lastDrawnFrame.current[idx] = frameIdx;
              }
            }
          }
        });

        if (uiTick % 3 === 0) {
          setSceneProgressUI([...currentSceneProg.current]);
        }
      }

      // ─── SHARED STORE WALKTHROUGH SLIDE TRACK ───
      const walkEl = walkthroughTrackRef.current;
      if (walkEl) {
        const rect = walkEl.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        targetWalkProg.current = Math.max(
          0,
          Math.min(1, -rect.top / scrollable)
        );
      }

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

      uiTick++;
      if (uiTick % 3 === 0) {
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
    const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
    if (isMobile) {
      if (idx === 0) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (walkthroughTrackRef.current) {
        const top =
          walkthroughTrackRef.current.getBoundingClientRect().top +
          window.scrollY;
        window.scrollTo({ top, behavior: "smooth" });
      }
      return;
    }

    const targetEl =
      idx < VIDEO_SCENES.length
        ? sceneTrackRefs.current[idx]
        : walkthroughTrackRef.current;
    if (targetEl) {
      const top = targetEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  const scrollToMobileScene = useCallback((sceneIdx: number) => {
    const mTrack = mobileTrackRef.current;
    if (!mTrack) return;
    const vh = window.innerHeight || 1;
    const scrollable = Math.max(1, mTrack.offsetHeight - vh);
    const startTop = mTrack.getBoundingClientRect().top + window.scrollY;
    const fraction = sceneIdx === 0 ? 0 : sceneIdx === 1 ? 0.36 : 0.72;
    window.scrollTo({
      top: startTop + fraction * scrollable,
      behavior: "smooth",
    });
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

  const activeMobileScene = VIDEO_SCENES[mobileSceneIdx] || VIDEO_SCENES[0];

  return (
    <div className="relative w-full bg-[#EFE5D1]">
      {/* ═══════════════════════════════════════════════════════════════════════
          MOBILE ONLY (< lg): ONE CONTINUOUS FULL-SCREEN CONSECUTIVE VIDEO FILM
          All 3 videos fit 100dvh full screen and scrub smoothly end-to-end
      ═══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={mobileTrackRef}
        className="lg:hidden relative h-[440vh] w-full bg-[#EFE5D1]"
      >
        <section className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          {/* Full-screen edge-to-edge video canvas */}
          <canvas
            ref={mobileCanvasRef}
            className="absolute inset-0 w-full h-full block"
          />

          {/* Subtle top & bottom gradient scrims so navbar, text, and buttons pop without hiding the center subject */}
          <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#F5EFE6]/90 via-[#F5EFE6]/45 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#F5EFE6]/95 via-[#F5EFE6]/70 to-transparent pointer-events-none" />

          {/* Mobile Overlay Layout */}
          <div className="relative z-10 h-full w-full px-4 pt-20 pb-5 flex flex-col justify-between">
            {/* TOP: Clean single-screen headline synced to current video part */}
            <div className="pt-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8A6D3B] font-semibold">
                  0{activeMobileScene.step} · {activeMobileScene.eyebrow}
                </span>
              </div>
              <h1
                key={activeMobileScene.id}
                className="font-display font-black text-[clamp(2.1rem,9.2vw,3.1rem)] leading-[0.95] tracking-tight text-[#1A1A1A] drop-shadow-[0_1px_1px_rgba(245,239,230,0.85)] transition-all duration-300"
              >
                {activeMobileScene.headline.join(" ")}
              </h1>
            </div>

            {/* BOTTOM: Compact Frosted Bar + Continuous Film Progress */}
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#F5EFE6]/82 backdrop-blur-md border border-[#1A1A1A]/10 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="text-[19px] font-display font-bold text-[#1A1A1A] leading-tight">
                    {activeMobileScene.title}
                  </h2>
                  <div className="flex items-center gap-1">
                    {VIDEO_SCENES.map((sc, sIdx) => (
                      <button
                        key={sc.id}
                        onClick={() => scrollToMobileScene(sIdx)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-all ${
                          mobileSceneIdx === sIdx
                            ? "bg-[#1A1A1A] text-[#F5EFE6] font-bold"
                            : "bg-[#1A1A1A]/10 text-[#5C554E]"
                        }`}
                      >
                        {sc.step}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-[12px] font-body text-[#3D2B1F]/90 leading-snug line-clamp-2 mb-3">
                  {activeMobileScene.description}
                </p>

                <div className="flex items-center gap-2.5">
                  <Link
                    href={activeMobileScene.ctaHref}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[11px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6] shadow-sm"
                  >
                    <span>{activeMobileScene.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    href={activeMobileScene.secondaryHref}
                    className="inline-flex items-center gap-1 px-4 py-2.5 rounded-full text-[11px] font-body font-medium border border-[#1A1A1A]/20 text-[#1A1A1A]"
                  >
                    <span>{activeMobileScene.secondaryLabel}</span>
                  </Link>
                </div>
              </div>

              {/* Continuous unified progress bar */}
              <div className="flex items-center justify-between text-[10px] font-mono text-[#3D2B1F]">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold">
                    {Math.round(mobileFilmProgUI * 100)}%
                  </span>
                  <div className="w-28 h-[2.5px] bg-[#1A1A1A]/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1A1A1A]"
                      style={{ width: `${Math.round(mobileFilmProgUI * 100)}%` }}
                    />
                  </div>
                  <span className="text-[#5C554E]">Scroll</span>
                </div>

                <button
                  onClick={() => scrollToSection(3)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F5EFE6]/85 border border-[#1A1A1A]/10 text-[#1A1A1A]"
                >
                  <span>Store Tour</span>
                  <ArrowDown className="w-3 h-3 animate-bounce" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          LAPTOP / DESKTOP ONLY (lg+): UNCHANGED 3 SCROLL-DRIVEN VIDEO SCENES
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="hidden lg:block">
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
              <section className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
                <canvas
                  ref={(el) => {
                    canvasRefs.current[idx] = el;
                  }}
                  className="absolute inset-0 w-full h-full block"
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#EFE5D1]/25 via-transparent to-[#EFE5D1]/25 pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#EFE5D1]/45 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#EFE5D1]/50 to-transparent pointer-events-none" />

                <div className="relative z-10 w-full max-w-[1600px] mx-auto px-14 h-full pt-24 pb-10 flex flex-col justify-between">
                  <div
                    className={`my-auto grid grid-cols-12 gap-6 items-center ${
                      scene.layout === "latte" ? "items-end pb-8" : ""
                    }`}
                  >
                    {/* LEFT COLUMN */}
                    <div
                      style={{
                        transform: `translate3d(0, ${Math.round((0.5 - prog) * -28)}px, 0)`,
                      }}
                      className="col-span-5 flex flex-col justify-center transition-opacity duration-500"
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

                      <div className="mt-10 flex items-center gap-5">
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

                    <div className="col-span-3" />

                    {/* RIGHT COLUMN */}
                    <div
                      style={{
                        transform: `translate3d(0, ${Math.round((0.5 - prog) * 24)}px, 0)`,
                      }}
                      className={`col-span-4 flex flex-col ${
                        scene.layout === "pour"
                          ? "self-end pb-6"
                          : "justify-center"
                      } pl-6 transition-opacity duration-500`}
                    >
                      <div className="max-w-sm">
                        <div className="flex items-baseline gap-3 mb-2">
                          <span className="text-[56px] font-display font-normal leading-none text-[#1A1A1A]/75">
                            {scene.step}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#5C554E]">
                            {scene.eyebrow}
                          </span>
                        </div>

                        <h2 className="text-[26px] font-display font-bold text-[#1A1A1A] leading-tight mb-2.5">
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

                  <div className="flex items-center justify-between text-[11px] font-mono text-[#3D2B1F]">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">0{idx + 1} / 04</span>
                      <div className="w-40 h-[2px] bg-[#1A1A1A]/15 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1A1A1A]"
                          style={{ width: `${Math.round(prog * 100)}%` }}
                        />
                      </div>
                      <span className="text-[#5C554E]">Scroll to scrub</span>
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

                {isCurrent && (
                  <div className="sr-only">Active scroll scene {idx + 1}</div>
                )}
              </section>
            </div>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          STORE WALKTHROUGH 5-PHOTO HORIZONTAL SLIDES (Desktop + Mobile responsive)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div
        ref={walkthroughTrackRef}
        className="relative h-[360vh] lg:h-[460vh] w-full bg-[#F0EBE3]"
      >
        <section className="sticky top-0 h-[100dvh] w-full overflow-hidden flex flex-col justify-between pt-16 sm:pt-20 lg:pt-24 pb-4 sm:pb-6 lg:pb-8">
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
            <div>
              <div className="flex items-baseline gap-2.5 mb-0.5 sm:mb-1">
                <span className="text-[28px] sm:text-[36px] lg:text-[42px] font-display font-normal leading-none text-[#1A1A1A]/75">
                  4
                </span>
                <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.2em] text-[#5C554E]">
                  SCROLL-DRIVEN STORE WALKTHROUGH
                </span>
              </div>
              <h2 className="font-display font-black text-2xl sm:text-4xl lg:text-5xl tracking-tight text-[#1A1A1A]">
                STEP INSIDE{" "}
                <span className="italic font-bold text-[#3D2B1F]">
                  The Liebe Cafe
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-[12px] font-body text-[#5C554E]">
              <span className="hidden sm:inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8A6D3B]" />
                Central Avenue, Ground Floor
              </span>
              <span className="hidden sm:inline text-[#1A1A1A]/20">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8A6D3B]" />
                11 AM – 11 PM
              </span>
              <Link
                href="/reserve"
                className="ml-auto sm:ml-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6] hover:bg-[#3D2B1F] transition-colors"
              >
                <Calendar className="w-3 h-3 text-[#D4B882]" />
                <span>Book Table • ₹100</span>
              </Link>
            </div>
          </div>

          <div className="my-auto w-full overflow-hidden py-2 sm:py-4">
            <div
              ref={slideTrackRef}
              className="flex items-stretch gap-4 sm:gap-8 lg:gap-10 px-4 sm:px-8 lg:px-14 w-max will-change-transform"
            >
              {STORE_SLIDES.map((slide, sIdx) => {
                const isFocused = sIdx === activeSlideIdx;
                return (
                  <article
                    key={slide.step}
                    onClick={() => scrollToSlide(sIdx)}
                    className={`cursor-pointer w-[84vw] sm:w-[64vw] lg:w-[46vw] shrink-0 transition-all duration-500 ${
                      isFocused
                        ? "opacity-100 scale-100"
                        : "opacity-80 scale-[0.97]"
                    }`}
                  >
                    <div className="relative rounded-3xl lg:rounded-[2rem] overflow-hidden bg-[#1A1A1A] border border-[#1A1A1A]/10 shadow-xl shadow-[#3D2B1F]/15 h-[48dvh] lg:h-[52vh] min-h-[260px] max-h-[520px] w-full">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                      <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 px-3 py-1 rounded-full bg-[#F5EFE6]/90 backdrop-blur-md text-[10px] font-mono uppercase tracking-widest text-[#1A1A1A] font-semibold">
                        {slide.step} / 0{STORE_SLIDES.length} · {slide.label}
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 text-white space-y-1">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-[#E7C7A4]">
                          {slide.subtitle}
                        </div>
                        <h3 className="text-lg sm:text-2xl font-display font-bold">
                          {slide.title}
                        </h3>
                        <p className="text-[11px] sm:text-[12px] font-body text-white/85 line-clamp-2 max-w-lg">
                          {slide.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}

              <div className="w-[84vw] sm:w-[54vw] lg:w-[34vw] shrink-0 pr-4 sm:pr-6">
                <div className="h-[48dvh] lg:h-[52vh] min-h-[260px] max-h-[520px] rounded-3xl lg:rounded-[2rem] bg-[#E8E0D4] border border-[#1A1A1A]/15 p-5 sm:p-8 flex flex-col justify-between shadow-xl">
                  <div className="space-y-2 sm:space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8A6D3B] font-semibold">
                      YOUR TABLE AWAITS
                    </span>
                    <h3 className="text-xl sm:text-3xl font-display font-bold text-[#1A1A1A] leading-tight">
                      Save Your Seat for{" "}
                      <span className="italic text-[#3D2B1F]">₹100</span>
                    </h3>
                    <p className="text-[12px] sm:text-[13px] font-body text-[#5C554E] leading-relaxed line-clamp-3 sm:line-clamp-none">
                      Choose your preferred 90-minute time slot indoors or under
                      our fairy-lit patio. Your ₹100 deposit is deducted from
                      your bill.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <Link
                      href="/reserve"
                      className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-[11px] sm:text-[12px] font-body font-semibold bg-[#1A1A1A] text-[#F5EFE6] hover:bg-[#3D2B1F] transition-colors"
                    >
                      <span>Reserve Table</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      href="/menu"
                      className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-full text-[11px] sm:text-[12px] font-body font-medium border border-[#1A1A1A]/20 text-[#1A1A1A] hover:bg-[#1A1A1A]/5 transition-colors"
                    >
                      View Menu
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 text-[10px] sm:text-[11px] font-mono text-[#5C554E]">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="font-semibold text-[#1A1A1A] shrink-0">
                04 / 04 · SLIDE 0{activeSlideIdx + 1} / 0{STORE_SLIDES.length}
              </span>
              <div className="flex-1 sm:w-44 h-[2px] bg-[#1A1A1A]/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1A1A1A]"
                  style={{ width: `${Math.round(walkProgressUI * 100)}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto max-w-full pb-1">
              {STORE_SLIDES.map((s, sIdx) => (
                <button
                  key={s.step}
                  onClick={() => scrollToSlide(sIdx)}
                  className={`px-2.5 sm:px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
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
                className="ml-1 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E8E0D4] border border-[#1A1A1A]/15 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F5EFE6] transition-colors shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Top</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Desktop Right-Edge Chapter Dots (laptop/desktop only) */}
      <div className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3">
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
                className={`text-[10px] font-mono transition-opacity ${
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

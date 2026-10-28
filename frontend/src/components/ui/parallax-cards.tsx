"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ParallaxCardData {
  id: string;
  code: string;
  title: string;
  category?: string;
  subtitle?: string;
  description?: string;
  weight?: string;
  skills?: readonly string[];
  benchmarks?: string;
  image?: string;
  accentColor?: string;
  accentBg?: string;
  badge?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface ParallaxCardsProps {
  images?: string[];
  cards?: ParallaxCardData[];
  cardCount?: number;
  perspective?: number;
  mouseSensitivity?: number;
  cardWidth?: number | string;
  cardHeight?: number | string;
  animationDuration?: number;
  enableDepthFog?: boolean;
  fogIntensity?: number;
  enableMagneticAttraction?: boolean;
  magneticStrength?: number;
  activeCardIndex?: number | null;
  onCardClick?: (index: number | null, card?: ParallaxCardData | string) => void;
  renderCard?: (card: ParallaxCardData, index: number, isActive: boolean) => React.ReactNode;
  theme?: "light" | "dark";
  className?: string;
}

export default function ParallaxCards({
  images = [],
  cards,
  cardCount,
  perspective = 2500,
  mouseSensitivity = 3,
  cardWidth,
  cardHeight,
  animationDuration = 1.0,
  enableDepthFog = true,
  fogIntensity = 0.6,
  enableMagneticAttraction = true,
  magneticStrength = 35,
  activeCardIndex: controlledActiveIndex,
  onCardClick,
  renderCard,
  theme = "dark",
  className,
}: ParallaxCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const mousePos = useRef({ x: 0, y: 0 });

  const [isInView, setIsInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [internalActiveCard, setInternalActiveCard] = useState<number | null>(null);

  const activeCard = controlledActiveIndex !== undefined ? controlledActiveIndex : internalActiveCard;
  const isLight = theme === "light";

  // Determine total items to render (up to 12)
  const totalAvailable = cards ? cards.length : images.length;
  const count = Math.min(cardCount || totalAvailable, 12);
  const activeItems = cards ? cards.slice(0, count) : images.slice(0, count);

  // Reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent | MediaQueryList) => {
      setPrefersReducedMotion(e.matches);
    };
    handler(mediaQuery);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Intersection observer for performance
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsInView(entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  // 12-point wide-space calibrated 3D matrix (fills entire viewport cleanly)
  const getPositions = useCallback(() => {
    if (typeof window === "undefined") return [];
    const rect = containerRef.current?.getBoundingClientRect();
    const w = rect && rect.width > 200 ? rect.width : window.innerWidth;
    const h = rect && rect.height > 200 ? rect.height : 700;

    return [
      // Top row — 4 cards across width
      { posX: -0.37 * w, posY: -0.28 * h, depth: -70,  size: 0.88, tiltX: -4, tiltY: 5 },
      { posX: -0.12 * w, posY: -0.30 * h, depth: -160, size: 0.82, tiltX: -6, tiltY: 2 },
      { posX:  0.12 * w, posY: -0.30 * h, depth: -130, size: 0.84, tiltX: -5, tiltY: -3 },
      { posX:  0.37 * w, posY: -0.28 * h, depth: -60,  size: 0.88, tiltX: -3, tiltY: -5 },

      // Middle row — 4 cards across width
      { posX: -0.38 * w, posY:  0.00 * h, depth: -140, size: 0.84, tiltX: 0,  tiltY: 6 },
      { posX: -0.13 * w, posY: -0.02 * h, depth: -40,  size: 0.92, tiltX: 1,  tiltY: 3 },
      { posX:  0.13 * w, posY: -0.02 * h, depth: -45,  size: 0.90, tiltX: 1,  tiltY: -3 },
      { posX:  0.38 * w, posY:  0.00 * h, depth: -150, size: 0.83, tiltX: 0,  tiltY: -6 },

      // Bottom row — 4 cards across width
      { posX: -0.37 * w, posY:  0.28 * h, depth: -80,  size: 0.86, tiltX: 5,  tiltY: 4 },
      { posX: -0.12 * w, posY:  0.29 * h, depth: -170, size: 0.81, tiltX: 6,  tiltY: 2 },
      { posX:  0.12 * w, posY:  0.29 * h, depth: -120, size: 0.85, tiltX: 5,  tiltY: -2 },
      { posX:  0.37 * w, posY:  0.28 * h, depth: -70,  size: 0.87, tiltX: 4,  tiltY: -4 },
    ].slice(0, count);
  }, [count]);

  // Fog & depth falloff calculation
  const getDepthStyle = useCallback(
    (depth: number) => {
      if (!enableDepthFog) return { opacity: 1, blur: 0 };
      const normalized = Math.abs(depth) / 800;
      return {
        opacity: Math.max(0.70, 1 - 0.35 * normalized * fogIntensity),
        blur: Math.min(2.5, 3.5 * normalized * fogIntensity),
      };
    },
    [enableDepthFog, fogIntensity]
  );

  // Animate card positions in 3D space
  const animateCards = useCallback(
    (activeIdx: number | null) => {
      const positions = getPositions();
      const isAnyActive = activeIdx !== null;

      cardsRef.current.forEach((cardEl, idx) => {
        if (!cardEl || !positions[idx]) return;

        const pos = positions[idx];
        const depthRank = 1000 - Math.round(Math.abs(pos.depth));
        const isActive = activeIdx === idx;
        const fog = getDepthStyle(pos.depth);

        gsap.to(cardEl, {
          x: isActive ? 0 : pos.posX,
          y: isActive ? 0 : pos.posY,
          z: isActive ? 380 : pos.depth,
          rotationX: isActive ? 0 : pos.tiltX,
          rotationY: isActive ? 0 : pos.tiltY,
          scale: isActive ? 1.55 : pos.size,
          zIndex: isActive ? 3000 : depthRank,
          opacity: isActive ? 1 : isAnyActive ? 0.22 : fog.opacity,
          filter: isActive ? "blur(0px)" : isAnyActive ? "blur(3px)" : `blur(${fog.blur}px)`,
          duration: animationDuration,
          ease: "power2.inOut",
        });
      });
    },
    [getPositions, animationDuration, getDepthStyle]
  );

  // Magnetic attraction toward cursor
  const applyMagneticForce = useCallback(() => {
    if (!enableMagneticAttraction || !isInView || prefersReducedMotion || activeCard !== null) return;

    const positions = getPositions();
    cardsRef.current.forEach((cardEl, idx) => {
      if (!cardEl || !positions[idx]) return;

      const rect = cardEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = mousePos.current.x - centerX;
      const deltaY = mousePos.current.y - centerY;
      const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      const factor = Math.max(0, 1 - dist / 500);

      const pullX = (deltaX / (dist || 1)) * factor * magneticStrength;
      const pullY = (deltaY / (dist || 1)) * factor * magneticStrength;

      const base = positions[idx];
      gsap.to(cardEl, {
        x: base.posX + (isNaN(pullX) ? 0 : pullX),
        y: base.posY + (isNaN(pullY) ? 0 : pullY),
        duration: 0.8,
        ease: "power2.out",
      });
    });
  }, [enableMagneticAttraction, magneticStrength, getPositions, isInView, prefersReducedMotion, activeCard]);

  // Handle scene tilt via mouse move
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!containerRef.current || !sceneRef.current || !isInView || prefersReducedMotion) return;

      mousePos.current = { x: e.clientX, y: e.clientY };

      if (activeCard !== null) return;

      const rect = containerRef.current.getBoundingClientRect();
      const normX = (e.clientX - rect.left) / rect.width - 0.5;
      const normY = (e.clientY - rect.top) / rect.height - 0.5;

      gsap.to(sceneRef.current, {
        rotationY: normX * mouseSensitivity,
        rotationX: -normY * mouseSensitivity,
        duration: 1.2,
        ease: "power1.out",
      });

      applyMagneticForce();
    },
    [mouseSensitivity, applyMagneticForce, isInView, prefersReducedMotion, activeCard]
  );

  // Card click trigger
  const handleCardClick = useCallback(
    (index: number | null) => {
      const nextActive = activeCard === index ? null : index;
      if (controlledActiveIndex === undefined) {
        setInternalActiveCard(nextActive);
      }
      animateCards(nextActive);

      if (sceneRef.current) {
        gsap.to(sceneRef.current, {
          rotationY: 0,
          rotationX: 0,
          duration: animationDuration,
          ease: "power2.inOut",
        });
      }

      const item = nextActive !== null ? (cards ? cards[nextActive] : images[nextActive]) : undefined;
      onCardClick?.(nextActive, item);
    },
    [activeCard, controlledActiveIndex, animateCards, animationDuration, cards, images, onCardClick]
  );

  // Initialize and mount listeners
  useEffect(() => {
    if (!isInView || prefersReducedMotion) return;
    animateCards(activeCard);

    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
    }

    const onResize = () => animateCards(activeCard);
    window.addEventListener("resize", onResize);

    return () => {
      container?.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", onResize);
    };
  }, [animateCards, handleMouseMove, isInView, prefersReducedMotion, activeCard]);

  // Update on items changed
  useEffect(() => {
    animateCards(activeCard);
  }, [cards, images, animateCards, activeCard]);

  // Reset scene on reduced motion
  useEffect(() => {
    if (prefersReducedMotion && sceneRef.current) {
      gsap.set(sceneRef.current, { rotationY: 0, rotationX: 0 });
    }
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (activeCard !== null) {
          handleCardClick(null);
        }
      }}
      className={cn(
        "relative w-full h-full overflow-hidden flex items-center justify-center select-none",
        className
      )}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        ref={sceneRef}
        className="absolute inset-0 flex items-center justify-center"
        style={{ transformStyle: "preserve-3d", pointerEvents: "none" }}
      >
        {activeItems.map((item, idx) => {
          const isActive = activeCard === idx;
          const isCardObj = typeof item !== "string";
          const cardData = isCardObj ? (item as ParallaxCardData) : null;
          const bgImg = typeof item === "string" ? item : cardData?.image;

          return (
            <button
              key={cardData?.id || idx}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick(idx);
              }}
              type="button"
              className={cn(
                "absolute rounded-2xl overflow-hidden cursor-pointer will-change-transform transition-all",
                "border text-left outline-none focus:outline-none",
                isLight
                  ? isActive
                    ? "ring-2 ring-[#0066cc] border-[#0066cc]/40 bg-white shadow-[0_30px_90px_rgba(0,102,204,0.28)]"
                    : "border-black/[0.08] hover:border-black/20 bg-white/95 backdrop-blur-md shadow-[0_10px_25px_-5px_rgba(0,0,0,0.07)] hover:shadow-lg"
                  : isActive
                  ? "ring-2 ring-white border-white/90 bg-[#161618] shadow-[0_25px_80px_rgba(255,255,255,0.18)]"
                  : "border-white/10 hover:border-white/30 bg-[#18181b]/95 backdrop-blur-md shadow-[0_15px_35px_-10px_rgba(0,0,0,0.6)] hover:shadow-2xl"
              )}
              style={{
                width: cardWidth || "min(240px, 68vw)",
                height: cardHeight || "min(270px, 42vh)",
                backgroundImage: bgImg ? `url(${bgImg})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
                transformStyle: "preserve-3d",
                pointerEvents: "auto",
                userSelect: "none",
              }}
            >
              {renderCard && cardData ? (
                renderCard(cardData, idx, isActive)
              ) : cardData ? (
                <DefaultCardView card={cardData} isActive={isActive} isLight={isLight} onClose={() => handleCardClick(null)} />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DefaultCardView({
  card,
  isActive,
  isLight = false,
  onClose,
}: {
  card: ParallaxCardData;
  isActive: boolean;
  isLight?: boolean;
  onClose?: () => void;
}) {
  const Icon = card.icon;
  const isCulture = card.weight?.includes("35%");

  if (isLight) {
    return (
      <div className="relative w-full h-full p-4 sm:p-5 flex flex-col justify-between bg-white text-[#1d1d1f] transition-all">
        {/* Subtle top accent strip */}
        <span
          className={cn(
            "absolute top-0 left-0 right-0 h-1",
            isCulture ? "bg-purple-500" : "bg-blue-500",
            isActive ? "opacity-100" : "opacity-70"
          )}
        />

        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              {Icon && (
                <div
                  className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center transition-colors shrink-0",
                    isActive
                      ? "bg-[#0066cc] text-white shadow-md shadow-[#0066cc]/30"
                      : card.accentBg || (isCulture ? "bg-purple-50 text-purple-600" : "bg-blue-50 text-blue-600")
                  )}
                >
                  <Icon className="w-4 h-4" />
                </div>
              )}
              <div>
                <span className={cn(
                  "text-[10px] font-mono tracking-wider font-bold block",
                  isCulture ? "text-purple-600" : "text-[#0066cc]"
                )}>
                  {card.code}
                </span>
                <span className="text-[10px] text-[#86868b] block -mt-0.5">
                  {isCulture ? "Culture Domain" : "Tech Domain"}
                </span>
              </div>
            </div>

            {/* Badge or Close Button */}
            {isActive ? (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onClose?.();
                }}
                className="w-6 h-6 rounded-full bg-[#f5f5f7] hover:bg-[#e5e5ea] flex items-center justify-center text-[#555] transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span
                className={cn(
                  "px-2 py-0.5 rounded-full text-[9px] font-semibold border",
                  isCulture
                    ? "bg-purple-50 text-purple-700 border-purple-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                )}
              >
                {isCulture ? "35% Culture" : "65% Tech"}
              </span>
            )}
          </div>

          <h3 className={cn(
            "font-semibold text-[#1d1d1f] tracking-tight leading-snug",
            isActive ? "text-[18px]" : "text-[14px]"
          )}>
            {card.title}
          </h3>

          {card.description && (
            <p className={cn(
              "mt-1.5 text-[#6e6e73] leading-relaxed",
              isActive ? "text-[12px]" : "text-[11px] line-clamp-2"
            )}>
              {card.description}
            </p>
          )}
        </div>

        {/* Bottom Details */}
        <div className="pt-2 border-t border-black/[0.05] space-y-2">
          {card.skills && card.skills.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {(isActive ? card.skills : card.skills.slice(0, 2)).map((skill, sIdx) => (
                <span
                  key={sIdx}
                  className="px-2 py-0.5 rounded-md bg-[#f5f5f7] text-[10px] text-[#444] border border-black/[0.04]"
                >
                  {skill}
                </span>
              ))}
              {!isActive && card.skills.length > 2 && (
                <span className="text-[10px] text-[#86868b] self-center">
                  +{card.skills.length - 2}
                </span>
              )}
            </div>
          )}

          {isActive && card.benchmarks && (
            <div className="pt-1 flex items-center justify-between text-[10px]">
              <span className="text-[#86868b]">Target:</span>
              <span className="font-mono text-[#0066cc] font-semibold truncate max-w-[190px]">
                {card.benchmarks}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] text-[#86868b] pt-0.5">
            <span>{isActive ? "Click card or background to close" : "Tap card to inspect"}</span>
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                isActive ? "bg-[#0066cc] animate-ping" : "bg-black/20"
              )}
            />
          </div>
        </div>
      </div>
    );
  }

  // Dark card styling (Sleek monochrome Apple dark tile)
  return (
    <div className="relative w-full h-full p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-b from-[#222225] via-[#1a1a1c] to-[#141416] text-white transition-all">
      {/* Subtle top accent strip */}
      <span
        className={cn(
          "absolute top-0 left-0 right-0 h-1 bg-white/40",
          isActive ? "opacity-100" : "opacity-40"
        )}
      />

      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {Icon && (
              <div
                className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center transition-colors shrink-0",
                  isActive
                    ? "bg-white text-black shadow-md shadow-white/20"
                    : "bg-white/10 text-white"
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div>
              <span className="text-[10px] font-mono tracking-wider font-bold block text-white">
                {card.code}
              </span>
              <span className="text-[10px] text-[#86868b] block -mt-0.5">
                {isCulture ? "Culture Domain" : "Tech Domain"}
              </span>
            </div>
          </div>

          {/* Badge or Close Button */}
          {isActive ? (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onClose?.();
              }}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold border bg-white/10 text-white/90 border-white/20">
              {isCulture ? "35% Culture" : "65% Tech"}
            </span>
          )}
        </div>

        <h3 className={cn(
          "font-semibold text-white tracking-tight leading-snug",
          isActive ? "text-[18px]" : "text-[14px]"
        )}>
          {card.title}
        </h3>

        {card.description && (
          <p className={cn(
            "mt-1.5 text-[#a1a1a6] leading-relaxed",
            isActive ? "text-[12px]" : "text-[11px] line-clamp-2"
          )}>
            {card.description}
          </p>
        )}
      </div>

      {/* Bottom Details */}
      <div className="pt-2 border-t border-white/10 space-y-2">
        {card.skills && card.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {(isActive ? card.skills : card.skills.slice(0, 2)).map((skill, sIdx) => (
              <span
                key={sIdx}
                className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-[#e5e5ea] border border-white/10"
              >
                {skill}
              </span>
            ))}
            {!isActive && card.skills.length > 2 && (
              <span className="text-[10px] text-[#86868b] self-center">
                +{card.skills.length - 2}
              </span>
            )}
          </div>
        )}

        {isActive && card.benchmarks && (
          <div className="pt-1 flex items-center justify-between text-[10px]">
            <span className="text-[#86868b]">Target:</span>
            <span className="font-mono text-white font-semibold truncate max-w-[190px]">
              {card.benchmarks}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import {
  Globe as GlobeIcon,
  Landmark,
  BarChart3,
  Sparkles,
  UserCheck,
} from "lucide-react";

export interface GlobeProps {
  className?: string;
  autoRotateSpeed?: number;
  interactive?: boolean;
}

export interface CompanyPin {
  id: string;
  name: string;
  domain: string;
  lat: number;
  lon: number;
}

// All 116 Companies with global tech hub geographic coordinates
export const ALL_116_COMPANIES: readonly CompanyPin[] = [
  // US West Coast / Silicon Valley / Seattle
  { id: "google", name: "Google", domain: "google.com", lat: 37.422, lon: -122.084 },
  { id: "apple", name: "Apple", domain: "apple.com", lat: 37.3346, lon: -122.009 },
  { id: "microsoft", name: "Microsoft", domain: "microsoft.com", lat: 47.674, lon: -122.1215 },
  { id: "amazon", name: "Amazon", domain: "amazon.com", lat: 47.6062, lon: -122.3321 },
  { id: "nvidia", name: "NVIDIA", domain: "nvidia.com", lat: 37.37, lon: -121.96 },
  { id: "openai", name: "OpenAI", domain: "openai.com", lat: 37.7618, lon: -122.4158 },
  { id: "netflix", name: "Netflix", domain: "netflix.com", lat: 37.2358, lon: -121.9624 },
  { id: "adobe", name: "Adobe", domain: "adobe.com", lat: 37.3308, lon: -121.894 },
  { id: "cisco", name: "Cisco Systems", domain: "cisco.com", lat: 37.411, lon: -121.928 },
  { id: "servicenow", name: "ServiceNow", domain: "servicenow.com", lat: 37.399, lon: -121.977 },
  { id: "uber", name: "Uber Technologies", domain: "uber.com", lat: 37.7758, lon: -122.392 },
  { id: "palantir", name: "Palantir Technologies", domain: "palantir.com", lat: 39.7392, lon: -104.9903 },
  { id: "snowflake", name: "Snowflake", domain: "snowflake.com", lat: 40.7608, lon: -111.891 },
  { id: "paypal", name: "PayPal", domain: "paypal.com", lat: 37.3725, lon: -121.9272 },
  { id: "spacex", name: "SpaceX", domain: "spacex.com", lat: 33.9207, lon: -118.3278 },
  { id: "autodesk", name: "Autodesk", domain: "autodesk.com", lat: 37.7955, lon: -122.3937 },
  { id: "ea", name: "Electronic Arts", domain: "ea.com", lat: 37.5317, lon: -122.2618 },
  { id: "nutanix", name: "Nutanix", domain: "nutanix.com", lat: 37.3861, lon: -122.0839 },
  { id: "cloudera", name: "Cloudera", domain: "cloudera.com", lat: 37.3949, lon: -122.0784 },
  { id: "guidewire", name: "Guidewire Software", domain: "guidewire.com", lat: 37.5483, lon: -122.3131 },
  { id: "xperi", name: "Xperi", domain: "xperi.com", lat: 37.3875, lon: -121.9636 },
  { id: "nurix", name: "Nurix Therapeutics", domain: "nurixtx.com", lat: 37.765, lon: -122.39 },
  { id: "devrev", name: "DevRev", domain: "devrev.ai", lat: 37.4419, lon: -122.143 },
  { id: "motorq", name: "Motorq", domain: "motorq.com", lat: 37.7749, lon: -122.4194 },

  // US East Coast / Midwest / South
  { id: "jpmorgan", name: "JPMorgan Chase", domain: "jpmorganchase.com", lat: 40.7559, lon: -73.9754 },
  { id: "morganstanley", name: "Morgan Stanley", domain: "morganstanley.com", lat: 40.7605, lon: -73.985 },
  { id: "citigroup", name: "Citigroup", domain: "citi.com", lat: 40.7209, lon: -74.011 },
  { id: "wellsfargo", name: "Wells Fargo", domain: "wellsfargo.com", lat: 37.7937, lon: -122.4014 },
  { id: "bnymellon", name: "BNY Mellon", domain: "bnymellon.com", lat: 40.7128, lon: -74.006 },
  { id: "fidelity", name: "Fidelity Investments", domain: "fidelity.com", lat: 42.3555, lon: -71.0565 },
  { id: "walmart", name: "Walmart", domain: "walmart.com", lat: 36.3729, lon: -94.2088 },
  { id: "oracle", name: "Oracle", domain: "oracle.com", lat: 30.2458, lon: -97.7289 },
  { id: "oraclefin", name: "Oracle Financial", domain: "oracle.com", lat: 30.2672, lon: -97.7431 },
  { id: "ibm", name: "IBM", domain: "ibm.com", lat: 41.1265, lon: -73.714 },
  { id: "dell", name: "Dell Technologies", domain: "dell.com", lat: 30.5083, lon: -97.6789 },
  { id: "hp", name: "HP", domain: "hp.com", lat: 37.4208, lon: -122.1481 },
  { id: "cmegroup", name: "CME Group", domain: "cmegroup.com", lat: 41.8781, lon: -87.6298 },
  { id: "akamai", name: "Akamai Technologies", domain: "akamai.com", lat: 42.3627, lon: -71.0858 },
  { id: "wbd", name: "Warner Bros. Discovery", domain: "wbd.com", lat: 40.7505, lon: -73.9934 },
  { id: "zs", name: "ZS Associates", domain: "zs.com", lat: 42.0451, lon: -87.6877 },
  { id: "optum", name: "Optum", domain: "optum.com", lat: 44.9778, lon: -93.265 },
  { id: "consilio", name: "Consilio", domain: "consilio.com", lat: 38.9072, lon: -77.0369 },
  { id: "skyhigh", name: "Skyhigh Security", domain: "skyhighsecurity.com", lat: 37.3861, lon: -121.9636 },
  { id: "nielseniq", name: "NielsenIQ", domain: "nielseniq.com", lat: 41.8781, lon: -87.6298 },
  { id: "dxc", name: "DXC Technology", domain: "dxc.com", lat: 38.9187, lon: -77.2311 },
  { id: "kyndryl", name: "Kyndryl", domain: "kyndryl.com", lat: 40.7527, lon: -73.9772 },
  { id: "udemy", name: "Udemy", domain: "udemy.com", lat: 37.7749, lon: -122.4194 },

  // Europe & UK
  { id: "deepmind", name: "DeepMind", domain: "deepmind.google", lat: 51.5304, lon: -0.1238 },
  { id: "barclays", name: "Barclays", domain: "barclays.com", lat: 51.5045, lon: -0.0195 },
  { id: "btgroup", name: "BT Group", domain: "bt.com", lat: 51.5155, lon: -0.0989 },
  { id: "sap", name: "SAP Labs", domain: "sap.com", lat: 49.305, lon: 8.643 },
  { id: "airbus", name: "Airbus", domain: "airbus.com", lat: 43.6047, lon: 1.4442 },
  { id: "volvo", name: "Volvo Group", domain: "volvogroup.com", lat: 57.7089, lon: 11.9746 },
  { id: "bosch", name: "Robert Bosch", domain: "bosch.com", lat: 48.7758, lon: 9.1829 },
  { id: "philips", name: "Philips", domain: "philips.com", lat: 52.3676, lon: 4.9041 },
  { id: "schneider", name: "Schneider Electric", domain: "se.com", lat: 48.8897, lon: 2.2418 },
  { id: "capgemini", name: "Capgemini", domain: "capgemini.com", lat: 48.8783, lon: 2.2982 },
  { id: "accenture", name: "Accenture", domain: "accenture.com", lat: 53.3498, lon: -6.2603 },
  { id: "amadeus", name: "Amadeus IT Group", domain: "amadeus.com", lat: 40.4168, lon: -3.7038 },
  { id: "spotify", name: "Spotify", domain: "spotify.com", lat: 59.3293, lon: 18.0686 },
  { id: "hexagon", name: "Hexagon", domain: "hexagon.com", lat: 59.3326, lon: 18.0649 },

  // India - Bengaluru & South Hubs
  { id: "infosys", name: "Infosys", domain: "infosys.com", lat: 12.8452, lon: 77.6602 },
  { id: "wipro", name: "Wipro", domain: "wipro.com", lat: 12.9103, lon: 77.6835 },
  { id: "flipkart", name: "Flipkart", domain: "flipkart.com", lat: 12.9345, lon: 77.6912 },
  { id: "swiggy", name: "Swiggy", domain: "swiggy.com", lat: 12.9279, lon: 77.6271 },
  { id: "zepto", name: "Zepto", domain: "zeptonow.com", lat: 12.9716, lon: 77.5946 },
  { id: "bigbasket", name: "BigBasket", domain: "bigbasket.com", lat: 12.9166, lon: 77.6101 },
  { id: "myntra", name: "Myntra", domain: "myntra.com", lat: 12.9352, lon: 77.6946 },
  { id: "zerodha", name: "Zerodha", domain: "zerodha.com", lat: 12.9141, lon: 77.6369 },
  { id: "groww", name: "Groww", domain: "groww.in", lat: 12.926, lon: 77.6762 },
  { id: "indmoney", name: "INDmoney", domain: "indmoney.com", lat: 12.9784, lon: 77.6408 },
  { id: "juspay", name: "Juspay", domain: "juspay.in", lat: 12.935, lon: 77.624 },
  { id: "epifi", name: "Epifi", domain: "fi.money", lat: 12.938, lon: 77.63 },
  { id: "leapfin", name: "Leap Finance", domain: "leapfinance.com", lat: 12.931, lon: 77.616 },
  { id: "rupeek", name: "Rupeek", domain: "rupeek.com", lat: 12.932, lon: 77.612 },
  { id: "acko", name: "Acko General Insurance", domain: "acko.com", lat: 12.929, lon: 77.68 },
  { id: "even", name: "Even Healthcare", domain: "even.in", lat: 12.937, lon: 77.619 },
  { id: "shadowfax", name: "Shadowfax", domain: "shadowfax.in", lat: 12.918, lon: 77.649 },
  { id: "dunzo", name: "Dunzo", domain: "dunzo.com", lat: 12.936, lon: 77.611 },
  { id: "samsungprism", name: "Samsung PRISM", domain: "samsung.com", lat: 12.991, lon: 77.693 },
  { id: "increff", name: "Increff", domain: "increff.com", lat: 12.923, lon: 77.685 },
  { id: "moveinsync", name: "MoveInSync", domain: "moveinsync.com", lat: 12.925, lon: 77.675 },
  { id: "hyperverge", name: "HyperVerge", domain: "hyperverge.co", lat: 12.934, lon: 77.614 },
  { id: "fractal", name: "Fractal Analytics", domain: "fractal.ai", lat: 12.981, lon: 77.728 },
  { id: "tredence", name: "Tredence", domain: "tredence.com", lat: 12.986, lon: 77.738 },
  { id: "llamalogisol", name: "Llama Logisol", domain: "llamalogisol.com", lat: 12.917, lon: 77.653 },
  { id: "mintair", name: "MintAir", domain: "mintair.io", lat: 12.975, lon: 77.605 },
  { id: "flam", name: "FLAM Gaming", domain: "flamapp.com", lat: 12.969, lon: 77.635 },
  { id: "kalvi", name: "Kalvi Education", domain: "kalvi.education", lat: 13.0827, lon: 80.2707 },
  { id: "freshworks", name: "Freshworks", domain: "freshworks.com", lat: 12.9863, lon: 80.2432 },
  { id: "cognizant", name: "Cognizant", domain: "cognizant.com", lat: 12.9056, lon: 80.2272 },
  { id: "darwinbox", name: "Darwinbox", domain: "darwinbox.com", lat: 17.4399, lon: 78.3752 },
  { id: "techmahindra", name: "Tech Mahindra", domain: "techmahindra.com", lat: 17.4474, lon: 78.3762 },
  { id: "3iinfotech", name: "3i Infotech", domain: "3i-infotech.com", lat: 17.44, lon: 78.38 },

  // India - Mumbai & Western Hubs
  { id: "tcs", name: "Tata Consultancy Services", domain: "tcs.com", lat: 18.9322, lon: 72.8317 },
  { id: "lti", name: "L&T Infotech", domain: "ltimindtree.com", lat: 19.1176, lon: 72.8708 },
  { id: "cleartrip", name: "Cleartrip", domain: "cleartrip.com", lat: 19.1197, lon: 72.8464 },
  { id: "bajajfinserv", name: "Bajaj Finserv Health", domain: "bajajfinserv.in", lat: 18.5529, lon: 73.893 },
  { id: "virtusa", name: "Virtusa", domain: "virtusa.com", lat: 18.559, lon: 73.79 },

  // India - Delhi NCR & Northern Hubs
  { id: "blinkit", name: "Blinkit", domain: "blinkit.com", lat: 28.4595, lon: 77.0266 },
  { id: "paytmmoney", name: "Paytm Money", domain: "paytm.com", lat: 28.5355, lon: 77.391 },
  { id: "bharatpe", name: "BharatPe", domain: "bharatpe.com", lat: 28.4986, lon: 77.0878 },
  { id: "mobikwik", name: "MobiKwik", domain: "mobikwik.com", lat: 28.4722, lon: 77.0725 },
  { id: "pw", name: "PhysicsWallah", domain: "pw.live", lat: 28.5823, lon: 77.3193 },
  { id: "upgrad", name: "upGrad", domain: "upgrad.com", lat: 19.076, lon: 72.8777 },
  { id: "simplilearn", name: "Simplilearn", domain: "simplilearn.com", lat: 12.928, lon: 77.683 },
  { id: "byjus", name: "Byju’s", domain: "byjus.com", lat: 12.935, lon: 77.61 },
  { id: "ecomexpress", name: "Ecom Express", domain: "ecomexpress.in", lat: 28.5085, lon: 77.0814 },
  { id: "genpact", name: "Genpact", domain: "genpact.com", lat: 28.4912, lon: 77.0905 },
  { id: "concentrix", name: "Concentrix", domain: "concentrix.com", lat: 28.4871, lon: 77.0934 },
  { id: "hcltech", name: "HCLTech", domain: "hcltech.com", lat: 28.5355, lon: 77.391 },
  { id: "bain", name: "Bain Capability Network", domain: "bain.com", lat: 28.4952, lon: 77.089 },
  { id: "proactively", name: "Proactively", domain: "proactively.com", lat: 28.4595, lon: 77.0266 },

  // Asia-Pacific & Rest of World
  { id: "atlassian", name: "Atlassian", domain: "atlassian.com", lat: -33.8688, lon: 151.2093 },
  { id: "commbank", name: "Commonwealth Bank", domain: "commbank.com.au", lat: -33.8718, lon: 151.2067 },
  { id: "mufg", name: "MUFG Bank", domain: "mufg.jp", lat: 35.6812, lon: 139.7671 },
  { id: "nttdata", name: "NTT DATA", domain: "nttdata.com", lat: 35.6586, lon: 139.7454 },
  { id: "sony", name: "Sony", domain: "sony.com", lat: 35.6268, lon: 139.7402 },
];

export function Globe({
  className = "",
  autoRotateSpeed = 0.003,
  interactive = true,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerDown = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });
  const phiRef = useRef(0);
  const thetaRef = useRef(0.25);
  const velocity = useRef({ x: 0, y: 0 });

  // Projected 2D company pins coordinates on screen
  const [pinPositions, setPinPositions] = useState<
    { id: string; x: number; y: number; opacity: number; visible: boolean }[]
  >([]);

  useEffect(() => {
    let width = 0;
    let animationFrameId: number;

    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth;
      }
    };
    window.addEventListener("resize", onResize);
    onResize();

    if (!canvasRef.current) return;

    const initialSize = (width || 440) * 2;

    const globe = createGlobe(canvasRef.current, {
      devicePixelRatio: 2,
      width: initialSize,
      height: initialSize,
      phi: 0,
      theta: 0.25,
      dark: 1, // Dark globe
      diffuse: 2.2, // Enhanced 3D curvature illumination
      mapSamples: 28000, // Denser dots for crisp continent contours
      mapBrightness: 14, // Bright, luminous country dots
      mapBaseBrightness: 0.04, // Deep contrast for oceans so landmasses pop
      baseColor: [0.08, 0.1, 0.15], // Deep dark navy sphere
      markerColor: [0, 0, 0], // Inactive
      glowColor: [0.18, 0.35, 0.7], // Atmospheric rim glow defining sphere edge
      markers: [], // NO BLUE DOTS
      arcs: [], // NO LINES
    });

    let frameCount = 0;

    const animate = () => {
      frameCount++;

      if (!pointerDown.current) {
        // Continuous auto-rotation when user is not dragging
        phiRef.current += autoRotateSpeed;

        // Apply inertia momentum damping
        phiRef.current += velocity.current.x;
        thetaRef.current += velocity.current.y;
        velocity.current.x *= 0.92;
        velocity.current.y *= 0.92;
      }

      // Clamp vertical tilt (theta) to prevent flipping
      thetaRef.current = Math.max(-1.1, Math.min(1.1, thetaRef.current));

      const phi = phiRef.current;
      const theta = thetaRef.current;

      globe.update({
        phi,
        theta,
        width: (width || 440) * 2,
        height: (width || 440) * 2,
        arcs: [],
      });

      // Update 2D Company Pin positions in exact sync with cobe's 3D globe coordinates
      if (width > 0 && frameCount % 2 === 0) {
        const nextPositions = ALL_116_COMPANIES.map((company, index) => {
          // Slight dispersion for dense metro clusters (10-15km) to prevent logo overlap
          const clusterOffset = (index % 5) * 0.18;
          const clusterAngle = index * 2.39996;
          const latOffset = Math.sin(clusterAngle) * clusterOffset;
          const lonOffset = Math.cos(clusterAngle) * clusterOffset * 1.1;

          const rLat = ((company.lat + latOffset) * Math.PI) / 180;
          const rLon = ((company.lon + lonOffset) * Math.PI) / 180 - Math.PI;
          const cosLat = Math.cos(rLat);

          // cobe sphere coordinates (radius = 0.82)
          const ptX = -cosLat * Math.cos(rLon) * 0.82;
          const ptY = Math.sin(rLat) * 0.82;
          const ptZ = cosLat * Math.sin(rLon) * 0.82;

          const cosTheta = Math.cos(theta);
          const cosPhi = Math.cos(phi);
          const sinTheta = Math.sin(theta);
          const sinPhi = Math.sin(phi);

          // cobe camera rotation matrix
          const c = cosPhi * ptX + sinPhi * ptZ;
          const s = sinPhi * sinTheta * ptX + cosTheta * ptY - cosPhi * sinTheta * ptZ;
          const z = -sinPhi * cosTheta * ptX + sinTheta * ptY + cosPhi * cosTheta * ptZ;

          // Project to canvas pixels
          const screenX = ((c + 1) / 2) * width;
          const screenY = ((-s + 1) / 2) * width;

          // z > 0 faces the viewer (front side of globe)
          const isVisible = z > 0.08;
          const opacity = isVisible ? Math.min(1, Math.max(0, (z - 0.08) * 3.5)) : 0;

          return {
            id: company.id,
            x: screenX,
            y: screenY,
            opacity,
            visible: isVisible,
          };
        });

        setPinPositions(nextPositions);
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [autoRotateSpeed]);

  const handlePointerDown = (clientX: number, clientY: number) => {
    if (!interactive) return;
    pointerDown.current = true;
    pointerStart.current = { x: clientX, y: clientY };
    velocity.current = { x: 0, y: 0 };
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "grabbing";
    }
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!interactive || !pointerDown.current) return;
    const deltaX = (clientX - pointerStart.current.x) * 0.005;
    const deltaY = (clientY - pointerStart.current.y) * 0.005;

    phiRef.current += deltaX;
    thetaRef.current += deltaY;

    velocity.current = { x: deltaX * 0.6, y: deltaY * 0.6 };
    pointerStart.current = { x: clientX, y: clientY };
  };

  const handlePointerUp = () => {
    pointerDown.current = false;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = "grab";
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-square max-w-[480px] mx-auto flex items-center justify-center select-none ${className}`}
    >
      {/* Deep electric blue ambient atmospheric aura */}
      <div className="absolute inset-4 rounded-full bg-radial from-[#003d80]/60 via-[#001433]/30 to-transparent blur-3xl pointer-events-none" />

      {/* WebGL 3D Globe Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handlePointerDown(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          handlePointerMove(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {}
          handlePointerUp();
        }}
        onPointerCancel={handlePointerUp}
        className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-700 [contain:layout_paint_size]"
        style={{
          width: "100%",
          height: "100%",
          maxWidth: "100%",
          aspectRatio: "1",
        }}
      />

      {/* All 116 Floating Company Logo Pins Projected onto 3D Coordinates */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {ALL_116_COMPANIES.map((company, index) => {
          const pos = pinPositions[index];
          if (!pos || !pos.visible) return null;

          return (
            <div
              key={company.id}
              className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 group cursor-pointer"
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                opacity: pos.opacity,
              }}
              title={company.name}
            >
              {/* Logo badge circular chip */}
              <div className="relative flex items-center justify-center">
                <div className="relative w-5 h-5 rounded-full bg-white border border-[#0066cc]/40 shadow-xs shadow-black/50 flex items-center justify-center p-0.5 hover:scale-135 hover:z-50 hover:border-[#0066cc] transition-all duration-150 bg-clip-padding">
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${company.domain}&sz=64`}
                    alt={company.name}
                    className="w-full h-full object-contain rounded-full select-none"
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = "none";
                    }}
                  />
                </div>

                {/* Hover Tooltip showing company name */}
                <div className="absolute bottom-full mb-1 hidden group-hover:flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#1d1d1f]/95 text-white text-[10px] font-medium whitespace-nowrap shadow-lg backdrop-blur-xs border border-white/10 z-30 pointer-events-none">
                  <span>{company.name}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3D Glowing Orbital Ring */}
      <div className="absolute inset-[-12%] pointer-events-none z-15 flex items-center justify-center">
        <div className="w-full h-full rounded-full border border-gray-400/60 shadow-[black] [transform:rotate(-16deg)_rotateX(74deg)]" />
      </div>

      {/* Floating Feature Text Boxes Orbiting Globe */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-visible">
        {/* 1. Top Left: Global Opportunities */}
        <div className="absolute top-[4%] -left-[4%] sm:-left-[10%] lg:-left-[14%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <GlobeIcon className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Global Opportunities
          </span>
        </div>

        {/* 2. Mid Left: Top Companies */}
        <div className="absolute top-[44%] -left-[6%] sm:-left-[14%] lg:-left-[18%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <Landmark className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Top Companies
          </span>
        </div>

        {/* 3. Bottom Left: Career Insights */}
        <div className="absolute bottom-[6%] -left-[2%] sm:-left-[8%] lg:-left-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <BarChart3 className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Career Insights
          </span>
        </div>

        {/* 4. Top Right: AI-Powered Analysis */}
        <div className="absolute top-[8%] -right-[2%] sm:-right-[8%] lg:-right-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            AI-Powered Analysis
          </span>
        </div>

        {/* 5. Bottom Right: Personalized Guidance */}
        <div className="absolute bottom-[10%] -right-[2%] sm:-right-[8%] lg:-right-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Personalized Guidance
          </span>
        </div>
      </div>

      {/* 3D Glowing Orbital Ring */}
      <div className="absolute inset-[-12%] pointer-events-none z-15 flex items-center justify-center">
        <div className="w-full h-full rounded-full border border-sky-400/40 shadow-[0_0_30px_rgba(56,189,248,0.3)] [transform:rotate(-16deg)_rotateX(74deg)]" />
      </div>

      {/* Floating Feature Text Boxes Orbiting Globe */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-visible">
        {/* 1. Top Left: Global Opportunities */}
        <div className="absolute top-[4%] -left-[4%] sm:-left-[10%] lg:-left-[14%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <GlobeIcon className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Global Opportunities
          </span>
        </div>

        {/* 2. Mid Left: Top Companies */}
        <div className="absolute top-[44%] -left-[6%] sm:-left-[14%] lg:-left-[18%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <Landmark className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Top Companies
          </span>
        </div>

        {/* 3. Bottom Left: Career Insights */}
        <div className="absolute bottom-[6%] -left-[2%] sm:-left-[8%] lg:-left-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <BarChart3 className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Career Insights
          </span>
        </div>

        {/* 4. Top Right: AI-Powered Analysis */}
        <div className="absolute top-[8%] -right-[2%] sm:-right-[8%] lg:-right-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            AI-Powered Analysis
          </span>
        </div>

        {/* 5. Bottom Right: Personalized Guidance */}
        <div className="absolute bottom-[10%] -right-[2%] sm:-right-[8%] lg:-right-[12%] pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(0,0,0,0.07),0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_35px_-4px_rgba(0,102,204,0.18)] hover:scale-105 transition-all duration-200 cursor-default">
          <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center text-[#0066cc] shrink-0 border border-blue-100">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs sm:text-[13px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap">
            Personalized Guidance
          </span>
        </div>
      </div>
    </div>
  );
}

export default Globe;

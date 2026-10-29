import React from "react";

export function ApexDoodlePattern() {
  return (
    <svg
      className="w-full h-full text-[#0066cc]"
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern
          id="apex-engineering-doodles"
          x="0"
          y="0"
          width="240"
          height="240"
          patternUnits="userSpaceOnUse"
        >
          {/* Row 1 (y: 10 - 45) */}
          {/* Database Cylinder */}
          <g transform="translate(15, 12)">
            <ellipse cx="12" cy="5" rx="11" ry="4" />
            <path d="M1 5v7c0 2.2 4.9 4 11 4s11-1.8 11-4V5" />
            <path d="M1 12v7c0 2.2 4.9 4 11 4s11-1.8 11-4v-7" />
          </g>

          {/* Git Branch */}
          <g transform="translate(60, 10)">
            <circle cx="6" cy="5" r="3" />
            <circle cx="6" cy="22" r="3" />
            <circle cx="19" cy="14" r="3" />
            <path d="M6 8v11M6 11c6 0 13 0 13 3" />
          </g>

          {/* Terminal Window */}
          <g transform="translate(105, 12)">
            <rect x="0" y="0" width="26" height="20" rx="3" />
            <path d="M4 8l3 2.5-3 2.5M10 13h5" />
            <line x1="0" y1="5" x2="26" y2="5" strokeWidth="0.8" />
          </g>

          {/* CPU Chip */}
          <g transform="translate(155, 12)">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <rect x="7" y="7" width="10" height="10" rx="1" />
            <path d="M8 0v3M12 0v3M16 0v3 M8 21v3M12 21v3M16 21v3 M0 8h3M0 12h3M0 16h3 M21 8h3M21 12h3M21 16h3" />
          </g>

          {/* Binary Tree */}
          <g transform="translate(202, 12)">
            <circle cx="12" cy="4" r="2.5" />
            <circle cx="4" cy="18" r="2.5" />
            <circle cx="20" cy="18" r="2.5" />
            <path d="M10 6l-5 10M14 6l5 10" />
          </g>

          {/* Row 2 (y: 50 - 95) */}
          {/* Curly Braces */}
          <g transform="translate(15, 60)">
            <path d="M6 0c-3 0-5 2-5 5v2c0 3-2 4-4 4 2 0 4 1 4 4v2c0 3 2 5 5 5" />
            <path d="M18 0c3 0 5 2 5 5v2c0 3 2 4 4 4-2 0-4 1-4 4v2c0 3-2 5-5 5" />
          </g>

          {/* Cloud Infra */}
          <g transform="translate(52, 60)">
            <path d="M4 14a6 6 0 0 1 11-4 5 5 0 0 1 8 3 4 4 0 0 1-2 7H4a4 4 0 0 1 0-6z" />
            <path d="M13 14v4M11 16l2-2 2 2" strokeWidth="1" />
          </g>

          {/* Docker Container Cube */}
          <g transform="translate(105, 58)">
            <path d="M12 1l11 6v12l-11 6-11-6V7z" />
            <path d="M1 7l11 6 11-6M12 13v12" />
          </g>

          {/* Bug / Debugger */}
          <g transform="translate(155, 58)">
            <ellipse cx="10" cy="13" rx="5" ry="7" />
            <circle cx="10" cy="5" r="3" />
            <path d="M3 10l-3-2M3 13H-1M3 16l-3 2 M17 10l3-2M17 13h4M17 16l3 2 M8 3L6 0M12 3l2-3" />
          </g>

          {/* Speed / Latency Gauge */}
          <g transform="translate(202, 60)">
            <path d="M3 17a10 10 0 1 1 18 0" />
            <circle cx="12" cy="17" r="2" />
            <path d="M12 15l4-5" />
          </g>

          {/* Row 3 (y: 105 - 145) */}
          {/* Code Tags </ > */}
          <g transform="translate(12, 110)">
            <path d="M6 3L1 8l5 5M16 3l5 5-5 5M12 1l-3 14" />
          </g>

          {/* Search / Analytics */}
          <g transform="translate(56, 110)">
            <circle cx="9" cy="9" r="6" />
            <path d="M14 14l5 5" />
            <path d="M7 9h4" strokeWidth="0.8" />
          </g>

          {/* Server Rack */}
          <g transform="translate(105, 108)">
            <rect x="0" y="0" width="24" height="20" rx="2" />
            <line x1="0" y1="7" x2="24" y2="7" />
            <line x1="0" y1="14" x2="24" y2="14" />
            <circle cx="4" cy="3.5" r="1" />
            <circle cx="4" cy="10.5" r="1" />
            <circle cx="4" cy="17.5" r="1" />
          </g>

          {/* Security Shield */}
          <g transform="translate(155, 108)">
            <path d="M10 1l9 4v7c0 6-9 10-9 10s-9-4-9-10V5z" />
            <path d="M7 10l2 2 4-4" strokeWidth="1.2" />
          </g>

          {/* Bar Chart Metrics */}
          <g transform="translate(204, 108)">
            <rect x="2" y="11" width="3.5" height="9" rx="0.5" />
            <rect x="8.5" y="6" width="3.5" height="14" rx="0.5" />
            <rect x="15" y="1" width="3.5" height="19" rx="0.5" />
            <line x1="0" y1="21" x2="21" y2="21" strokeWidth="1" />
          </g>

          {/* Row 4 (y: 155 - 195) */}
          {/* APEX Delta mark */}
          <g transform="translate(14, 160)">
            <path d="M12 2l10 18H2z" />
            <circle cx="12" cy="13" r="2" />
          </g>

          {/* Rocket / Deployment */}
          <g transform="translate(56, 158)">
            <path d="M12 1c4 0 7 4 8 10l-4 4-7-7 3-7z" />
            <path d="M16 15l-3 4-4-1 1-4 6 1z" />
            <path d="M9 8l-4 1-1 4 4-3 1-2z" />
            <circle cx="14" cy="7" r="1.5" />
          </g>

          {/* Infinity / CI-CD */}
          <g transform="translate(106, 164)">
            <path d="M6 8c-3 0-5-2-5-4s2-4 5-4 5 8 8 8 5-2 5-4-2-4-5-4-5 8-8 8z" />
          </g>

          {/* Lock / Cryptography */}
          <g transform="translate(156, 158)">
            <rect x="2" y="8" width="16" height="12" rx="2" />
            <path d="M5 8V5a5 5 0 0 1 10 0v3" />
            <circle cx="10" cy="13" r="1.5" />
          </g>

          {/* Developer Coffee Cup */}
          <g transform="translate(204, 160)">
            <path d="M3 5h14v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" />
            <path d="M17 7h3a2 2 0 0 1 0 4h-3" />
            <path d="M7 1v2M10 0v3M13 1v2" strokeWidth="0.8" />
          </g>

          {/* Row 5 (y: 205 - 235) */}
          {/* Binary Bits */}
          <g transform="translate(15, 212)">
            <text x="0" y="10" fontSize="10" fontFamily="monospace" fontWeight="bold" stroke="none" fill="currentColor">
              1010
            </text>
          </g>

          {/* RADIX badge text */}
          <g transform="translate(55, 212)">
            <text x="0" y="10" fontSize="9" fontFamily="monospace" fontWeight="bold" stroke="none" fill="currentColor">
              RADIX
            </text>
          </g>

          {/* API Chip */}
          <g transform="translate(105, 208)">
            <rect x="0" y="0" width="22" height="14" rx="3" />
            <text x="3" y="10" fontSize="7.5" fontFamily="monospace" fontWeight="bold" stroke="none" fill="currentColor">
              API
            </text>
          </g>

          {/* Tier-1 / L5 Badge */}
          <g transform="translate(158, 210)">
            <circle cx="9" cy="9" r="8" />
            <text x="5" y="12" fontSize="8" fontFamily="monospace" fontWeight="bold" stroke="none" fill="currentColor">
              L5
            </text>
          </g>

          {/* Lightning / Fast Latency */}
          <g transform="translate(208, 208)">
            <path d="M8 1L2 10h6l-2 9 8-11h-6z" />
          </g>
        </pattern>
      </defs>

      <rect width="100%" height="100%" fill="url(#apex-engineering-doodles)" />
    </svg>
  );
}

export default ApexDoodlePattern;


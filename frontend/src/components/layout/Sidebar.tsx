"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FileSearch,
  ShieldAlert,
  Network,
  Zap,
  Cpu,
  Mic,
  Settings,
  Menu,
  X,
  BookOpen,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "JD Analytics",
    href: "/jd-analytics",
    icon: FileText,
  },
  {
    name: "Resume Parser",
    href: "/resume-parser",
    icon: FileSearch,
  },
  {
    name: "Talent Check",
    href: "/talent-check",
    icon: ShieldAlert,
  },
  {
    name: "Skill Match",
    href: "/skill-match",
    icon: Network,
  },
  {
    name: "Pathly",
    href: "/chat",
    icon: Zap,
  },
  {
    name: "Mock Interview",
    href: "/interview",
    icon: Mic,
  },
  {
    name: "Profile Builder",
    href: "/profile",
    icon: Cpu,
  },
  {
    name: "The Helper",
    href: "/helper",
    icon: BookOpen,
  },
  {
    name: "Chat Room",
    href: "/chat-room",
    icon: Radio,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      {/* Mobile Floating Trigger Pill */}
      <div className="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ backgroundColor: "#09090B" }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white border border-[#27272A] shadow-2xl text-xs font-semibold backdrop-blur-xl active:scale-95 transition-all cursor-pointer hover:bg-black"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>{mobileOpen ? "Close Menu" : "Navigate APEX"}</span>
        </button>
      </div>

      {/* Mobile Drawer Backdrop & Capsule (Deep Solid Black Blur) */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-md z-40 animate-fadeIn"
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{ backgroundColor: "#09090B" }}
            className="fixed inset-x-4 bottom-20 max-w-xs mx-auto border border-[#27272A] rounded-[28px] p-3 shadow-2xl text-white space-y-2 z-50 backdrop-blur-2xl animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#27272A] px-2">
              <span className="font-bold text-sm tracking-wide text-white">Menu Navigation</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-[#1E1E22]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1 py-1 max-h-[55vh] overflow-y-auto">
              {navigationItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 p-1.5 rounded-2xl transition-all",
                      isActive
                        ? "bg-white text-black font-bold shadow-xs"
                        : "text-neutral-300 hover:bg-[#1C1C20] hover:text-white font-medium"
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                        isActive
                          ? "bg-white text-black"
                          : "bg-[#18181C] text-neutral-300 border border-[#27272A]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm">{item.name}</span>
                  </Link>
                );
              })}

              <div className="pt-2 border-t border-[#27272A]">
                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 p-1.5 rounded-2xl transition-all",
                    pathname === "/settings"
                      ? "bg-white text-black font-bold shadow-xs"
                      : "text-neutral-300 hover:bg-[#1C1C20] hover:text-white font-medium"
                  )}
                >
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                      pathname === "/settings"
                        ? "bg-white text-black"
                        : "bg-[#18181C] text-neutral-300 border border-[#27272A]"
                    )}
                  >
                    <Settings className="h-4 w-4" />
                  </div>
                  <span className="text-sm">Settings</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar: Seamlessly extending down from the Navbar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          backgroundColor: "#09090B",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderLeft: "1px solid #27272A",
          borderRight: "1px solid #27272A",
          borderBottom: "1px solid #27272A",
          borderTop: "none",
          boxShadow: isHovered
            ? "0 25px 60px -12px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(255, 255, 255, 0.08)"
            : "0 15px 35px -8px rgba(0, 0, 0, 0.8)",
        }}
        className={cn(
          "hidden lg:flex flex-col justify-between fixed top-16 left-3.5 z-20 select-none overflow-hidden",
          "h-fit max-h-[calc(100vh-4.5rem)] rounded-b-[28px] text-white",
          "transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isHovered ? "w-[240px]" : "w-[68px]"
        )}
      >
        <div className="flex flex-col">
          {/* Navigation Items (Directly starting from top, seamlessly extending from Navbar) */}
          <nav className="p-1.5 pt-2 space-y-1">
            {navigationItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center rounded-2xl transition-all duration-200 group relative",
                    isActive
                      ? "bg-white text-black font-bold p-1 shadow-xs"
                      : "hover:bg-[#18181C] p-1 text-neutral-300 hover:text-white",
                    isHovered ? "w-full justify-start" : "w-10 justify-center mx-auto"
                  )}
                >
                  {/* Rounded Squircle Tile */}
                  <div
                    className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200",
                      isActive
                        ? "bg-white text-black"
                        : "bg-[#141417] text-neutral-300 border border-[#27272A] group-hover:bg-[#202024] group-hover:text-white group-hover:scale-105"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Text Label (visible when hovered/expanded) */}
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-200 whitespace-nowrap pl-2.5",
                      isHovered
                        ? "opacity-100 max-w-[150px] translate-x-0"
                        : "opacity-0 max-w-0 -translate-x-2 pointer-events-none"
                    )}
                  >
                    <span
                      className={cn(
                        "text-[12.5px] truncate block font-medium",
                        isActive ? "text-black font-bold" : "text-neutral-200 group-hover:text-white"
                      )}
                    >
                      {item.name}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section with Divider & Settings */}
        <div className="p-1.5 pb-2">
          <div className="border-t border-[#27272A] mx-1 mb-1" />
          <Link
            href="/settings"
            className={cn(
              "flex items-center rounded-2xl transition-all duration-200 group p-1 hover:bg-[#18181C] text-neutral-300 hover:text-white",
              pathname === "/settings" ? "bg-white text-black font-bold shadow-xs" : "",
              isHovered ? "w-full justify-start" : "w-10 justify-center mx-auto"
            )}
          >
            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200",
                pathname === "/settings"
                  ? "bg-white text-black"
                  : "bg-[#141417] text-neutral-300 border border-[#27272A] group-hover:bg-[#202024] group-hover:text-white group-hover:scale-105"
              )}
            >
              <Settings className="h-4 w-4" />
            </div>

            <div
              className={cn(
                "overflow-hidden transition-all duration-200 whitespace-nowrap pl-2.5",
                isHovered
                  ? "opacity-100 max-w-[150px] translate-x-0"
                  : "opacity-0 max-w-0 -translate-x-2 pointer-events-none"
              )}
            >
              <span
                className={cn(
                  "text-[12.5px] truncate block font-medium",
                  pathname === "/settings" ? "text-black font-bold" : "text-neutral-200 group-hover:text-white"
                )}
              >
                Settings
              </span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Spacer rail for Desktop Layout to reserve space next to fixed sidebar */}
      <div className="hidden lg:block w-[76px] shrink-0 self-stretch relative overflow-hidden" aria-hidden="true">
        {pathname !== "/dashboard" && !pathname?.startsWith("/chat") && !pathname?.startsWith("/pathly") && (
          <div
            className="absolute inset-0 opacity-[0.065] dark:opacity-[0.04] dark:invert pointer-events-none"
            style={{
              backgroundImage: "url('/images/woven-pattern.png')",
              backgroundRepeat: "repeat",
              backgroundSize: "93px 192px",
              backgroundAttachment: "fixed",
            }}
          />
        )}
      </div>
    </>
  );
}

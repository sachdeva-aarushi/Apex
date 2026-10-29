"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Cpu,
  Network,
  Zap,
  ChevronRight,
  Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ApexNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  href?: string;
  type: "profile" | "benchmark" | "advisor";
}

const INITIAL_NOTIFICATIONS: ApexNotification[] = [
  {
    id: "notif-profile-readiness",
    title: "Profile Calibration Reminder",
    description: "Complete your core competency signals to unlock two-pass semantic matching.",
    timestamp: "Just now",
    read: false,
    href: "/profile",
    type: "profile",
  },
  {
    id: "notif-benchmark-ready",
    title: "Benchmark Target Alignment",
    description: "Standard enterprise software engineer benchmark requirements are ready to compare.",
    timestamp: "2h ago",
    read: false,
    href: "/skill-match",
    type: "benchmark",
  },
  {
    id: "notif-advisor-mentorship",
    title: "Pathly Career Advisor",
    description: "AI-grounded career roadmap guidance is active and ready for your queries.",
    timestamp: "1d ago",
    read: true,
    href: "/chat",
    type: "advisor",
  },
];

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<ApexNotification[]>(INITIAL_NOTIFICATIONS);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Load notifications from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("apex_notifications");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setNotifications(parsed);
          return;
        }
      }
      // Save initial defaults if empty
      localStorage.setItem("apex_notifications", JSON.stringify(INITIAL_NOTIFICATIONS));
    } catch {
      // ignore
    }
  }, []);

  // Save changes to localStorage
  const persistNotifications = (updated: ApexNotification[]) => {
    setNotifications(updated);
    try {
      localStorage.setItem("apex_notifications", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Close on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    persistNotifications(updated);
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    persistNotifications(updated);
  };

  const getIcon = (type: ApexNotification["type"]) => {
    switch (type) {
      case "profile":
        return <Cpu className="h-3.5 w-3.5" />;
      case "benchmark":
        return <Network className="h-3.5 w-3.5" />;
      case "advisor":
        return <Zap className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell Button with Unread Indicator */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        className={cn(
          "relative p-2 rounded-full transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400",
          isOpen
            ? "text-white bg-[#1E1E22]"
            : "text-neutral-400 hover:text-white hover:bg-[#1E1E22]"
        )}
      >
        <Bell className="h-4 w-4" />

        {/* Subtle Unread Dot */}
        {unreadCount > 0 && (
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-[#09090B] animate-pulse"
            aria-hidden="true"
          />
        )}
      </button>

      {/* Dropdown Panel Anchored Below Bell */}
      {isOpen && (
        <div
          role="region"
          aria-label="Notification Center"
          style={{
            backgroundColor: "#09090B",
            borderColor: "#27272A",
          }}
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl border shadow-2xl z-50 text-white overflow-hidden backdrop-blur-2xl animate-fadeIn"
        >
          {/* Header */}
          <div className="p-3.5 sm:p-4 border-b border-[#27272A] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs sm:text-sm tracking-tight text-white">
                Notifications
              </span>
              {unreadCount > 0 ? (
                <span className="text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  {unreadCount} unread
                </span>
              ) : (
                <span className="text-[10px] text-neutral-400 bg-neutral-800/80 px-2 py-0.5 rounded-full">
                  Caught up
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-[11px] font-semibold text-neutral-400 hover:text-white transition-colors flex items-center gap-1 cursor-pointer focus:outline-none"
              >
                <CheckCheck className="h-3 w-3" />
                <span>Mark all as read</span>
              </button>
            )}
          </div>

          {/* List of Notifications */}
          <div className="max-h-[65vh] overflow-y-auto divide-y divide-[#1F1F24]">
            {notifications.length > 0 ? (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleMarkAsRead(item.id)}
                  className={cn(
                    "p-3.5 sm:p-4 transition-colors cursor-pointer flex items-start gap-3 group",
                    item.read
                      ? "hover:bg-[#141417] opacity-80"
                      : "bg-[#121216] hover:bg-[#18181D]"
                  )}
                >
                  {/* Type Icon */}
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-105",
                      item.read
                        ? "bg-[#1C1C20] text-neutral-400 border border-[#27272A]"
                        : "bg-white text-black font-semibold shadow-xs"
                    )}
                  >
                    {getIcon(item.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={cn(
                          "text-xs truncate",
                          item.read
                            ? "font-medium text-neutral-300"
                            : "font-bold text-white"
                        )}
                      >
                        {item.title}
                      </h4>

                      {!item.read && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0"
                          aria-label="Unread"
                        />
                      )}
                    </div>

                    <p className="text-[11px] text-neutral-400 leading-snug mt-1">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[10px] text-neutral-500 font-mono">
                        {item.timestamp}
                      </span>

                      {item.href && (
                        <Link
                          href={item.href}
                          onClick={() => {
                            handleMarkAsRead(item.id);
                            setIsOpen(false);
                          }}
                          className="text-[10px] font-semibold text-neutral-300 hover:text-white flex items-center gap-0.5 transition-colors"
                        >
                          <span>Open</span>
                          <ChevronRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              /* Simple Empty State */
              <div className="p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto text-neutral-500">
                  <Inbox className="h-5 w-5" />
                </div>
                <p className="text-xs font-semibold text-neutral-300">
                  No notifications yet
                </p>
                <p className="text-[11px] text-neutral-500 max-w-xs mx-auto">
                  Updates on career profile calibration and benchmark comparisons will appear here.
                </p>
              </div>
            )}
          </div>

          {/* Footer with link to Settings / Notifications */}
          <div className="p-2.5 px-4 bg-[#0D0D10] border-t border-[#27272A] flex items-center justify-between text-xs">
            <span className="text-[10px] text-neutral-500 font-medium">
              Career Signals
            </span>
            <Link
              href="/settings/notifications"
              onClick={() => setIsOpen(false)}
              className="text-[11px] font-semibold text-neutral-400 hover:text-white transition-colors flex items-center gap-1"
            >
              <span>Preferences</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}


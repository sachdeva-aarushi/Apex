import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[#09090B] text-[#141414] selection:bg-neutral-300 selection:text-black overflow-x-hidden">
      {/* ── RESTORED ORIGINAL DARK CHARCOAL DOTTED BACKDROP & SOFT CENTRAL GLOW ── */}
      <div
        className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Dark charcoal / near-black gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse at 50% 15%, #18181C 0%, #101014 55%, #09090B 100%)",
          }}
        />

        {/* Subtle dotted texture */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Soft central glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[36rem] w-[36rem] rounded-full bg-white/[0.035] blur-3xl transform-gpu" />
      </div>

      {/* Full-width dark navbar passing behind sidebar */}
      <Header />

      <div className="flex relative z-10">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}

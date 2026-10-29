import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import FlowField from "@/components/ui/flow-field";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#D9D9D9] via-[#CDCDCD] to-[#BFBFBF] text-[#141414] selection:bg-neutral-300 selection:text-black overflow-x-hidden">
      {/* Interactive FlowField Canvas with sparkling black particle trails over grey gradient */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-85">
        <FlowField
          density={4.5}
          speed={1.05}
          scale={0.0035}
          fade={0.055}
          lineWidth={1.5}
          colors={[
            "rgba(0, 0, 0, 0.95)",
            "rgba(12, 12, 15, 0.85)",
            "rgba(25, 25, 30, 0.75)",
            "rgba(40, 40, 48, 0.65)",
            "rgba(0, 0, 0, 1.0)",
          ]}
        />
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

import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ApexFloatingAssistant } from "@/components/ui/ApexFloatingAssistant";
import { PathlyFloatingButton } from "@/components/layout/PathlyFloatingButton";

export const metadata: Metadata = {
  title: "APEX - Career Intelligence & Precision Talent Matching",
  description:
    "An AI-powered career intelligence platform to understand your skills, identify gaps, compare role requirements, and explore best-fit companies.",
  icons: {
    icon: "/apex-brand.png",
    shortcut: "/apex-brand.png",
    apple: "/apex-brand.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="font-sans antialiased text-[#141414] bg-gradient-to-b from-[#D9D9D9] via-[#CDCDCD] to-[#BFBFBF] min-h-screen selection:bg-neutral-300 selection:text-black">
        <Providers>
          {children}
          <PathlyFloatingButton />
          <ApexFloatingAssistant />
        </Providers>
      </body>
    </html>
  );
}

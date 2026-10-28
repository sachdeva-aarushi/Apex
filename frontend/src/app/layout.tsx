import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "APEX - Career Intelligence & Precision Talent Matching",
  description:
    "Autonomous Career Intelligence platform: JD Analytics, Resume Parsing, Profile Builder, Talent Check, and Skill Matching.",
  icons: {
    icon: "/images/apex-logo.png",
    shortcut: "/images/apex-logo.png",
    apple: "/images/apex-logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="font-sans antialiased text-[#111413] bg-[#F4F0E8] selection:bg-[#E85D26] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

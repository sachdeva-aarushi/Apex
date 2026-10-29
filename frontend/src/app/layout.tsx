import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { PathlyFloatingButton } from "@/components/layout/PathlyFloatingButton";

export const metadata: Metadata = {
  title: "APEX - Career Intelligence & Precision Talent Matching",
  description:
    "An AI-powered career intelligence platform to understand your skills, identify gaps, compare role requirements, and explore best-fit companies.",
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
      <body className="font-sans antialiased text-[#141414] bg-[#FAFAFA] selection:bg-neutral-200 selection:text-black">
        <Providers>
          {children}
          <PathlyFloatingButton />
        </Providers>
      </body>
    </html>
  );
}

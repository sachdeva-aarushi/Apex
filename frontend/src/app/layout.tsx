import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "APEX - Career Intelligence & Talent Matching Platform",
  description:
    "AI-Powered Career Intelligence: JD Analytics, Resume Parsing, Profile Builder, Talent Check, and Skill Matching.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased text-slate-900 bg-[#FAF9F6]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function PathlyRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/chat");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--page-shell-bg)] text-[#141414]">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#141414] text-white">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
        <h2 className="text-base font-semibold">Opening Pathly...</h2>
        <p className="text-xs text-neutral-500">
          Redirecting to Pathly career advisor.
        </p>
        <Link
          href="/chat"
          className="inline-block text-xs font-semibold text-neutral-900 underline hover:text-black"
        >
          Click here if not redirected
        </Link>
      </div>
    </div>
  );
}

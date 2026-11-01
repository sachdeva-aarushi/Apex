"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Loader2, PlayCircle, X, Link2 } from "lucide-react";

interface VideoInputProps {
  onTranscribe: (url: string) => void;
  isTranscribing: boolean;
  currentUrl?: string;
  onReset?: () => void;
  hasData: boolean;
}

export function VideoInput({
  onTranscribe,
  isTranscribing,
  currentUrl,
  onReset,
  hasData,
}: VideoInputProps) {
  const [inputUrl, setInputUrl] = useState(currentUrl || "");

  const handleSubmit = () => {
    if (inputUrl.trim() && !isTranscribing) {
      onTranscribe(inputUrl.trim());
    }
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSubmit();
  };

  const handleReset = () => {
    setInputUrl("");
    onReset?.();
  };

  return (
    <div className="space-y-3">
      {/* URL Row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500 pointer-events-none" />
          <input
            type="url"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Paste YouTube URL — e.g. https://youtube.com/watch?v=..."
            disabled={isTranscribing}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0F0F12] border border-[#2A2A2E] text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-[#4F46E5] disabled:opacity-50 transition-colors"
          />
        </div>

        {hasData ? (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1C1C20] border border-[#2A2A2E] text-neutral-400 hover:text-white hover:border-[#3A3A3E] text-sm font-medium transition-all"
          >
            <X className="h-4 w-4" />
            Reset
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!inputUrl.trim() || isTranscribing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all"
          >
            {isTranscribing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <PlayCircle className="h-4 w-4" />
                Analyse
              </>
            )}
          </button>
        )}
      </div>

      {isTranscribing && (
        <p className="text-xs text-neutral-500 animate-pulse">
          Fetching transcript and extracting topics with AI… This may take 20–40 seconds for longer videos.
        </p>
      )}
    </div>
  );
}


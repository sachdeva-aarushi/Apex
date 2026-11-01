"use client";

import { useState } from "react";
import { X, Link2, Loader2 } from "lucide-react";

interface LinkVideoModalProps {
  videoUrl: string;
  onLink: (lectureTopic: string) => Promise<unknown>;
  onClose: () => void;
  isLinking: boolean;
}

const SUGGESTED_TOPICS = [
  "Object-Oriented Programming",
  "Data Structures",
  "Algorithms",
  "Web Development",
  "Machine Learning",
  "System Design",
  "Database",
  "Networking",
  "Operating Systems",
  "Python",
  "JavaScript",
  "React",
];

export function LinkVideoModal({ videoUrl, onLink, onClose, isLinking }: LinkVideoModalProps) {
  const [topic, setTopic] = useState("");
  const [success, setSuccess] = useState(false);

  const handleLink = async () => {
    if (!topic.trim()) return;
    const result = await onLink(topic.trim()) as { linked?: boolean; duplicate?: boolean } | null;
    if (result && result.linked) setSuccess(true);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#0D0D12] border border-[#2A2A35] rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Link to Lecture</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#1A1A22] border border-[#2A2A35] flex items-center justify-center text-neutral-500 hover:text-white transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-3">
              <Link2 className="h-6 w-6 text-green-400" />
            </div>
            <p className="text-sm font-semibold text-white">Linked successfully!</p>
            <p className="text-xs text-neutral-500 mt-1">
              This video is now connected to <span className="text-indigo-400">{topic}</span>
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 px-4 py-2 rounded-xl bg-[#1A1A22] border border-[#2A2A35] text-sm text-neutral-300 hover:text-white transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* Video URL preview */}
            <div className="mb-4 px-3 py-2 rounded-xl bg-[#0A0A0E] border border-[#1E1E28] text-xs text-neutral-500 font-mono truncate">
              {videoUrl}
            </div>

            {/* Topic input */}
            <label className="block text-xs font-semibold text-neutral-400 mb-2">
              Lecture / Skill Topic
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLink()}
              placeholder="e.g. Polymorphism, Binary Trees…"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0A0E] border border-[#1E1E28] text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-[#4F46E5] transition-colors"
            />

            {/* Suggestions */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {SUGGESTED_TOPICS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTopic(s)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] border transition-all ${
                    topic === s
                      ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                      : "bg-[#0F0F14] border-[#1E1E28] text-neutral-500 hover:border-[#3A3A45] hover:text-neutral-300"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-[#1A1A22] border border-[#2A2A35] text-sm text-neutral-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLink}
                disabled={!topic.trim() || isLinking}
                className="flex-1 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-40 text-sm text-white font-semibold flex items-center justify-center gap-2 transition-all"
              >
                {isLinking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                {isLinking ? "Linking…" : "Link Video"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}


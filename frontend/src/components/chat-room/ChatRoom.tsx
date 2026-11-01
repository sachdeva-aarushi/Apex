"use client";

import React, { useState, useEffect, useRef, useMemo, KeyboardEvent } from "react";
import {
  Send,
  Radio,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  ExternalLink,
  Copy,
  Check,
  Smartphone,
  Sparkles,
  Users,
  Search,
  AlertTriangle,
  Flame,
  MessageCircle,
  Lightbulb,
  Rocket,
  Bug,
  HelpCircle,
} from "lucide-react";
import {
  NTFY_TOPIC,
  NTFY_BASE_URL,
  NtfyMessage,
  publishToNtfy,
  fetchNtfyHistory,
  playNotificationChime,
  triggerBrowserNotification,
  requestNotificationPermission,
} from "@/lib/ntfy";

const AVAILABLE_TAGS = [
  { id: "chat", label: "General", icon: MessageCircle, color: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
  { id: "loudspeaker", label: "Alert", icon: AlertTriangle, color: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { id: "rocket", label: "Deploy", icon: Rocket, color: "text-purple-400 border-purple-500/30 bg-purple-500/10" },
  { id: "bulb", label: "Idea", icon: Lightbulb, color: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10" },
  { id: "bug", label: "Bug", icon: Bug, color: "text-rose-400 border-rose-500/30 bg-rose-500/10" },
  { id: "fire", label: "Urgent", icon: Flame, color: "text-red-400 border-red-500/30 bg-red-500/10" },
  { id: "question", label: "Help", icon: HelpCircle, color: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10" },
];

function getAvatarColor(name: string) {
  const colors = [
    "from-indigo-500 to-violet-600",
    "from-blue-500 to-cyan-500",
    "from-emerald-500 to-teal-600",
    "from-amber-500 to-orange-600",
    "from-rose-500 to-pink-600",
    "from-fuchsia-500 to-purple-600",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function formatTimestamp(unixSec: number) {
  if (!unixSec) return "";
  const d = new Date(unixSec * 1000);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function ChatRoom() {
  const [topic, setTopic] = useState(NTFY_TOPIC);
  const [sender, setSender] = useState("Anonymous");
  const [inputMessage, setInputMessage] = useState("");
  const [selectedTag, setSelectedTag] = useState("chat");
  const [priority, setPriority] = useState<number>(3);
  const [messages, setMessages] = useState<NtfyMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Settings
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsAllowed, setNotificationsAllowed] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());

  // Load username & settings from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedName = localStorage.getItem("apex_chat_sender");
      if (storedName) {
        setSender(storedName);
      } else {
        const defaultName = `User-${Math.floor(1000 + Math.random() * 9000)}`;
        setSender(defaultName);
        localStorage.setItem("apex_chat_sender", defaultName);
      }

      if ("Notification" in window) {
        setNotificationsAllowed(Notification.permission === "granted");
      }
    }
  }, []);

  const handleSenderChange = (name: string) => {
    setSender(name);
    if (typeof window !== "undefined") {
      localStorage.setItem("apex_chat_sender", name);
    }
  };

  // Scroll to bottom
  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  // Initial history load + SSE streaming
  useEffect(() => {
    let isMounted = true;

    // 1. Fetch past messages
    fetchNtfyHistory(topic, "24h").then((history) => {
      if (!isMounted) return;
      const unique = history.filter((m) => {
        if (!m.id) return false;
        if (seenIdsRef.current.has(m.id)) return false;
        seenIdsRef.current.add(m.id);
        return true;
      });
      setMessages((prev) => {
        const merged = [...prev, ...unique];
        merged.sort((a, b) => a.time - b.time);
        return merged;
      });
      setTimeout(() => scrollToBottom(false), 100);
    });

    // 2. Open SSE stream
    try {
      const sseUrl = `${NTFY_BASE_URL}/${topic}/sse`;
      const sse = new EventSource(sseUrl);
      eventSourceRef.current = sse;

      sse.onopen = () => {
        if (isMounted) setIsConnected(true);
      };

      sse.onmessage = (event) => {
        if (!isMounted) return;
        try {
          const data = JSON.parse(event.data) as NtfyMessage;
          if (data.event === "message") {
            if (seenIdsRef.current.has(data.id)) return;
            seenIdsRef.current.add(data.id);

            setMessages((prev) => [...prev, data]);
            scrollToBottom();

            // Sound chime
            if (soundEnabled) {
              playNotificationChime();
            }

            // Push notification
            triggerBrowserNotification(data.title || `Alert on #${topic}`, data.message);
          }
        } catch (e) {
          console.debug("SSE parse error:", e);
        }
      };

      sse.onerror = () => {
        if (isMounted) setIsConnected(false);
      };
    } catch (e) {
      console.warn("EventSource error:", e);
    }

    return () => {
      isMounted = false;
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [topic, soundEnabled]);

  // Send message
  const handleSend = async () => {
    const text = inputMessage.trim();
    if (!text || isSending) return;

    setIsSending(true);
    try {
      await publishToNtfy({
        topic,
        sender,
        message: text,
        priority,
        tags: [selectedTag],
      });
      setInputMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToggleNotifications = async () => {
    if (notificationsAllowed) {
      setNotificationsAllowed(false);
    } else {
      const perm = await requestNotificationPermission();
      setNotificationsAllowed(perm === "granted");
    }
  };

  const handleCopyInvite = () => {
    const url = `${NTFY_BASE_URL}/${topic}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Filter messages
  const filteredMessages = useMemo(() => {
    if (!searchQuery.trim()) return messages;
    const q = searchQuery.toLowerCase();
    return messages.filter(
      (m) =>
        m.message?.toLowerCase().includes(q) ||
        m.title?.toLowerCase().includes(q) ||
        m.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [messages, searchQuery]);

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] max-w-7xl mx-auto px-2 sm:px-4 py-3">
      {/* ── Top Header Banner ── */}
      <div className="bg-[#0D0D12] border border-[#1E1E28] rounded-2xl p-3.5 mb-3 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Room details */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Radio className="h-5 w-5 text-white" />
              </div>
              <span
                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#0D0D12] ${
                  isConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
                title={isConnected ? "Connected to NTFY Live SSE" : "Reconnecting..."}
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                  Chat Room
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#181824] border border-[#2B2B3F] text-indigo-400 font-mono">
                    #{topic}
                  </span>
                </h1>
                <span className="text-[11px] text-neutral-400 hidden sm:inline">
                  • Real-Time Pub-Sub via NTFY
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Any message sent here triggers instant push notifications across all connected peers and phones.
              </p>
            </div>
          </div>

          {/* Controls & Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Direct NTFY web link / QR info */}
            <a
              href={`${NTFY_BASE_URL}/${topic}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14141C] border border-[#242432] hover:border-indigo-500/50 text-xs text-neutral-300 hover:text-white transition-all"
              title="Open raw NTFY web portal or subscribe on Android/iOS app"
            >
              <Smartphone className="h-3.5 w-3.5 text-indigo-400" />
              <span>Mobile / Web App</span>
              <ExternalLink className="h-3 w-3 text-neutral-500" />
            </a>

            {/* Copy invite button */}
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#14141C] border border-[#242432] hover:border-[#38384C] text-xs text-neutral-300 hover:text-white transition-all"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? "Copied Link!" : "Copy Topic"}</span>
            </button>

            {/* Sound toggle */}
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2 rounded-xl border text-xs transition-all ${
                soundEnabled
                  ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
                  : "bg-[#14141C] border-[#242432] text-neutral-500"
              }`}
              title={soundEnabled ? "Notification sound enabled" : "Sound muted"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Browser push notifications toggle */}
            <button
              type="button"
              onClick={handleToggleNotifications}
              className={`p-2 rounded-xl border text-xs transition-all ${
                notificationsAllowed
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-[#14141C] border-[#242432] text-neutral-500"
              }`}
              title={notificationsAllowed ? "Desktop push notifications active" : "Enable desktop notifications"}
            >
              {notificationsAllowed ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* User Identity & Search bar */}
        <div className="mt-3 pt-3 border-t border-[#1E1E28] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-neutral-400">Broadcasting as:</span>
            <div className="flex items-center gap-1.5 bg-[#08080B] px-2.5 py-1 rounded-lg border border-[#242432]">
              <div className={`w-3.5 h-3.5 rounded-full bg-gradient-to-r ${getAvatarColor(sender)}`} />
              <input
                type="text"
                value={sender}
                onChange={(e) => handleSenderChange(e.target.value)}
                placeholder="Your Name"
                className="bg-transparent text-white font-medium focus:outline-none w-28 text-xs"
              />
            </div>
          </div>

          <div className="relative flex-1 max-w-xs min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-500 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chat or alerts..."
              className="w-full pl-8 pr-3 py-1 rounded-lg bg-[#08080B] border border-[#242432] text-white text-xs placeholder-neutral-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* ── Message Stream Panel ── */}
      <div className="flex-1 min-h-0 bg-[#0D0D12] border border-[#1E1E28] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scroll">
          {filteredMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#14141E] border border-[#242432] flex items-center justify-center">
                <Users className="h-6 w-6 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-neutral-300">Room is Ready for Alerts</p>
                <p className="text-xs text-neutral-400 mt-1 max-w-md">
                  Messages broadcast to this room will immediately push to all open APEX tabs, CLI daemons,
                  and anyone subscribed to topic <span className="text-indigo-400 font-mono">nexus-alerts-sih2026</span>.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {["🚀 System deployment started", "💡 Reviewing candidate match algorithms", "📢 Meeting in 10 mins"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setInputMessage(preset)}
                    className="px-3 py-1.5 rounded-xl text-xs text-neutral-400 bg-[#14141E] border border-[#222232] hover:border-indigo-500 hover:text-indigo-300 transition-all"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const senderName = msg.title?.split("•")[0]?.split("via")[0]?.trim() || "Anonymous";
              const isMe = senderName.toLowerCase() === sender.toLowerCase();
              const tag = msg.tags?.[0];
              const tagConfig = AVAILABLE_TAGS.find((t) => t.id === tag) || AVAILABLE_TAGS[0];
              const TagIcon = tagConfig.icon;

              return (
                <div
                  key={msg.id || `${msg.time}-${Math.random()}`}
                  className={`flex gap-3 group ${isMe ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Sender Avatar */}
                  <div
                    className={`shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br ${getAvatarColor(
                      senderName
                    )} flex items-center justify-center text-xs font-bold text-white shadow-md`}
                  >
                    {senderName.slice(0, 1).toUpperCase()}
                  </div>

                  {/* Message Bubble */}
                  <div className={`max-w-[80%] space-y-1 ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                    <div className="flex items-center gap-2 px-1">
                      <span className="text-xs font-semibold text-neutral-300">
                        {isMe ? "You" : senderName}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        {formatTimestamp(msg.time)}
                      </span>
                      {tag && (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.2 rounded-md border ${tagConfig.color}`}
                        >
                          <TagIcon className="h-2.5 w-2.5" />
                          {tagConfig.label}
                        </span>
                      )}
                      {msg.priority && msg.priority >= 4 && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.2 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 font-bold">
                          <Flame className="h-2.5 w-2.5" />
                          HIGH
                        </span>
                      )}
                    </div>

                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                        isMe
                          ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm shadow-indigo-600/10"
                          : "bg-[#14141E] border border-[#242435] text-neutral-200 rounded-tl-sm"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* ── Message Composer Bar ── */}
        <div className="border-t border-[#1E1E28] p-3 bg-[#0A0A0E] space-y-2">
          {/* Tag & Priority Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              <span className="text-neutral-400 text-[11px] mr-1">Alert Tag:</span>
              {AVAILABLE_TAGS.map((t) => {
                const Icon = t.icon;
                const isSelected = selectedTag === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTag(t.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] transition-all shrink-0 ${
                      isSelected
                        ? t.color + " font-semibold ring-1 ring-indigo-500/40"
                        : "bg-[#14141C] border-[#222232] text-neutral-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Priority Selector */}
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-neutral-400 text-[11px] mr-1">Priority:</span>
              {[
                { val: 3, label: "Normal" },
                { val: 4, label: "High" },
                { val: 5, label: "Urgent" },
              ].map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setPriority(p.val)}
                  className={`px-2 py-0.5 rounded-md text-[11px] border transition-all ${
                    priority === p.val
                      ? p.val === 5
                        ? "bg-red-500/20 border-red-500 text-red-300 font-bold"
                        : "bg-indigo-500/20 border-indigo-500 text-indigo-300 font-semibold"
                      : "bg-[#14141C] border-[#222232] text-neutral-400"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input text + Broadcast button */}
          <div className="flex gap-2 items-end">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type an alert or message to broadcast to all peers... (Enter to send, Shift+Enter for newline)"
              rows={2}
              className="flex-1 resize-none px-3.5 py-2.5 rounded-xl bg-[#14141C] border border-[#242435] text-white text-sm placeholder-neutral-400 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!inputMessage.trim() || isSending}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Broadcast</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


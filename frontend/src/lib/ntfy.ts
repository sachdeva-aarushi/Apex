/**
 * NTFY Client Utility for real-time pub/sub group chat.
 * Topic default: nexus-alerts-sih2026
 */

export const NTFY_TOPIC = "nexus-alerts-sih2026";
export const NTFY_BASE_URL = "https://ntfy.sh";

export interface NtfyMessage {
  id: string;
  time: number;
  event: "open" | "keepalive" | "message";
  topic: string;
  title?: string;
  message: string;
  priority?: number;
  tags?: string[];
  click?: string;
}

/**
 * Play a subtle modern 2-tone notification sound using Web Audio API
 */
export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now); // D5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.15);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.08); // A5
    gain2.gain.setValueAtTime(0.18, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.35);
  } catch (err) {
    // Audio context may be blocked by browser policy before first interaction
    console.debug("Audio chime skipped:", err);
  }
}

/**
 * Send browser push notification if permitted
 */
export function triggerBrowserNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, {
        body,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      });
    } catch (e) {
      console.debug("Native notification skipped:", e);
    }
  }
}

/**
 * Request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "denied";
  }
  return await Notification.requestPermission();
}

/**
 * Publish a message to NTFY topic
 */
export async function publishToNtfy(params: {
  topic?: string;
  sender: string;
  message: string;
  priority?: number;
  tags?: string[];
}): Promise<NtfyMessage> {
  const topic = params.topic || NTFY_TOPIC;
  const title = `${params.sender} • APEX`;

  // First try direct publish to ntfy.sh (CORS-friendly open pub-sub)
  try {
    const res = await fetch(`${NTFY_BASE_URL}/${topic}`, {
      method: "POST",
      headers: {
        Title: title,
        Priority: String(params.priority || 3),
        Tags: (params.tags || ["chat", "speech_balloon"]).join(","),
        "X-Sender": params.sender,
      },
      body: params.message,
    });
    if (res.ok) {
      return (await res.json()) as NtfyMessage;
    }
  } catch (e) {
    console.warn("Direct NTFY publish failed, trying backend proxy...", e);
  }

  // Fallback to backend proxy endpoint
  const backendBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
  const proxyRes = await fetch(`${backendBase}/chat-room/publish`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      topic,
      sender: params.sender,
      message: params.message,
      priority: params.priority || 3,
      tags: params.tags || ["chat", "speech_balloon"],
    }),
  });

  if (!proxyRes.ok) {
    throw new Error(`Failed to publish message: ${proxyRes.statusText}`);
  }
  return (await proxyRes.json()) as NtfyMessage;
}

/**
 * Fetch past messages for the topic
 */
export async function fetchNtfyHistory(
  topic: string = NTFY_TOPIC,
  since: string = "24h"
): Promise<NtfyMessage[]> {
  try {
    const res = await fetch(`${NTFY_BASE_URL}/${topic}/json?poll=1&since=${since}`);
    if (res.ok) {
      const text = await res.text();
      const list: NtfyMessage[] = [];
      for (const line of text.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed) as NtfyMessage;
          if (parsed.event === "message") {
            list.push(parsed);
          }
        } catch {
          // ignore invalid json line
        }
      }
      return list;
    }
  } catch (err) {
    console.warn("Direct NTFY history fetch failed, trying backend proxy:", err);
  }

  // Fallback to backend proxy
  try {
    const backendBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
    const proxyRes = await fetch(`${backendBase}/chat-room/history?topic=${topic}&since=${since}`);
    if (proxyRes.ok) {
      const data = await proxyRes.json();
      return data.messages || [];
    }
  } catch {
    // fallback empty
  }
  return [];
}


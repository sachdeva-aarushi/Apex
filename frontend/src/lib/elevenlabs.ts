/**
 * Multi-Provider Human Voice TTS Engine.
 * 1. ElevenLabs TTS (Primary: ultra-realistic human voice using Adam)
 * 2. Deepgram Aura TTS (Secondary: fast neural conversational human voice)
 * 3. Enhanced Web Speech Synthesis (Calm 0.88x pacing with watchdog timeout)
 */

let activeAudioElement: HTMLAudioElement | null = null;
let activeWatchdog: NodeJS.Timeout | null = null;
let activeAbortController: AbortController | null = null;

export function stopSpeaking(): void {
  // Abort any in-flight network requests
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {}
    activeAbortController = null;
  }

  // Clear watchdog timer
  if (activeWatchdog) {
    clearTimeout(activeWatchdog);
    activeWatchdog = null;
  }

  // Stop & clear active HTML5 audio
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.src = "";
    } catch {}
    activeAudioElement = null;
  }

  // Cancel any active browser speech synthesis
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

/**
 * Fallback to browser SpeechSynthesis with natural human pacing (0.88)
 * and an automatic safety watchdog to prevent stuck state.
 */
export async function speakTextFallback(
  text: string,
  onStart: () => void,
  onEnd: () => void
): Promise<void> {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onStart();
    setTimeout(onEnd, 1200);
    return;
  }

  stopSpeaking();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.88;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.includes("Natural") ||
          v.name.includes("Online") ||
          v.name.includes("Google") ||
          v.name.includes("Guy") ||
          v.name.includes("Christopher") ||
          v.name.includes("Samantha"))
    ) || voices.find((v) => v.lang.startsWith("en"));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  let ended = false;
  const finish = () => {
    if (!ended) {
      ended = true;
      if (activeWatchdog) {
        clearTimeout(activeWatchdog);
        activeWatchdog = null;
      }
      onEnd();
    }
  };

  const words = text.split(/\s+/).length;
  const maxWaitMs = Math.max(3000, (words / 2.0) * 1000 + 4000);
  activeWatchdog = setTimeout(finish, maxWaitMs);

  utterance.onstart = () => onStart();
  utterance.onend = finish;
  utterance.onerror = finish;

  window.speechSynthesis.speak(utterance);
}

/**
 * ElevenLabs High-Quality Human Voice TTS.
 */
export async function speakElevenLabs(
  text: string,
  apiKey: string,
  voiceId: string = "pNInz6obpgDQGcFmaJgB",
  onStart: () => void,
  onEnd: () => void
): Promise<boolean> {
  if (!apiKey || apiKey.trim().length < 20) return false;

  // Cancel any previous in-flight requests or audio
  stopSpeaking();

  const controller = new AbortController();
  activeAbortController = controller;

  try {
    const cleanVoice = voiceId?.trim() || "pNInz6obpgDQGcFmaJgB";
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${cleanVoice}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_turbo_v2_5",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.8,
          },
        }),
        signal: controller.signal,
      }
    );

    if (controller.signal.aborted) return false;

    if (!response.ok) {
      console.warn("ElevenLabs TTS HTTP error:", response.status);
      return false;
    }

    const blob = await response.blob();
    if (controller.signal.aborted) return false;

    // Safety check: ensure no other audio is playing
    if (activeAudioElement) {
      try {
        activeAudioElement.pause();
        activeAudioElement.src = "";
      } catch {}
      activeAudioElement = null;
    }

    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.playbackRate = 0.97;
    activeAudioElement = audio;

    let finished = false;
    const cleanup = () => {
      if (!finished) {
        finished = true;
        if (activeWatchdog) {
          clearTimeout(activeWatchdog);
          activeWatchdog = null;
        }
        URL.revokeObjectURL(audioUrl);
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
        onEnd();
      }
    };

    const words = text.split(/\s+/).length;
    const maxDuration = Math.max(4000, (words / 2.0) * 1000 + 4000);
    activeWatchdog = setTimeout(cleanup, maxDuration);

    audio.onplay = () => onStart();
    audio.onended = cleanup;
    audio.onerror = cleanup;

    await audio.play();
    return true;
  } catch (err: any) {
    if (err?.name === "AbortError" || controller.signal.aborted) {
      return false; // Intentionally aborted, not an error
    }
    console.warn("ElevenLabs TTS playback error:", err);
    return false;
  }
}

/**
 * Deepgram Aura neural voices (aura-orion-en).
 */
export async function speakDeepgramAura(
  text: string,
  apiKey: string,
  voice: string = "aura-orion-en",
  onStart: () => void,
  onEnd: () => void
): Promise<boolean> {
  if (!apiKey || apiKey.trim().length < 10) return false;

  stopSpeaking();

  const controller = new AbortController();
  activeAbortController = controller;

  try {
    const response = await fetch(
      `https://api.deepgram.com/v1/speak?model=${encodeURIComponent(voice)}`,
      {
        method: "POST",
        headers: {
          Authorization: `Token ${apiKey.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      }
    );

    if (controller.signal.aborted) return false;

    if (!response.ok) {
      console.warn("Deepgram Aura TTS HTTP error:", response.status);
      return false;
    }

    const blob = await response.blob();
    if (controller.signal.aborted) return false;

    if (activeAudioElement) {
      try {
        activeAudioElement.pause();
        activeAudioElement.src = "";
      } catch {}
      activeAudioElement = null;
    }

    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.playbackRate = 0.95;
    activeAudioElement = audio;

    let finished = false;
    const cleanup = () => {
      if (!finished) {
        finished = true;
        if (activeWatchdog) {
          clearTimeout(activeWatchdog);
          activeWatchdog = null;
        }
        URL.revokeObjectURL(audioUrl);
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
        onEnd();
      }
    };

    const words = text.split(/\s+/).length;
    const maxDuration = Math.max(4000, (words / 2.0) * 1000 + 4000);
    activeWatchdog = setTimeout(cleanup, maxDuration);

    audio.onplay = () => onStart();
    audio.onended = cleanup;
    audio.onerror = cleanup;

    await audio.play();
    return true;
  } catch (err: any) {
    if (err?.name === "AbortError" || controller.signal.aborted) {
      return false;
    }
    console.warn("Deepgram Aura playback error:", err);
    return false;
  }
}

/**
 * Universal Speak Function:
 * 1. ElevenLabs (Adam / human realistic voice)
 * 2. Deepgram Aura (human tone, natural speed)
 * 3. Browser SpeechSynthesis (calm pacing with fallback)
 */
export async function speakText(
  text: string,
  elevenlabsApiKey: string,
  elevenlabsVoiceId: string,
  onStart: () => void,
  onEnd: () => void,
  deepgramApiKey?: string,
  deepgramVoice: string = "aura-orion-en"
): Promise<void> {
  // 1. ElevenLabs (Primary for realistic human sound)
  const cleanKey =
    elevenlabsApiKey?.trim() ||
    process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY ||
    "sk_f0e84574c3da5a9f2f3bc25407fa048fbc7396eb321ed217";
  const cleanVoice =
    elevenlabsVoiceId?.trim() ||
    process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID ||
    "pNInz6obpgDQGcFmaJgB";

  if (cleanKey && cleanKey.length > 20) {
    const elSuccess = await speakElevenLabs(
      text,
      cleanKey,
      cleanVoice,
      onStart,
      onEnd
    );
    if (elSuccess) return;
  }

  // 2. Deepgram Aura (Secondary human conversational voice)
  const effectiveDeepgramKey =
    deepgramApiKey ||
    process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY ||
    "b643a2c7c699c03aba460dc32ac37a487b35e413";

  if (effectiveDeepgramKey && effectiveDeepgramKey.length > 10) {
    const dgSuccess = await speakDeepgramAura(
      text,
      effectiveDeepgramKey,
      deepgramVoice,
      onStart,
      onEnd
    );
    if (dgSuccess) return;
  }

  // 3. Browser Speech Synthesis Fallback
  return speakTextFallback(text, onStart, onEnd);
}

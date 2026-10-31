/**
 * Deepgram Speech-to-Text WebSocket Client with browser fallback.
 */

export class DeepgramSTT {
  private apiKey: string;
  private onTranscriptCallback: (text: string, isFinal: boolean, isSpeechFinal?: boolean) => void;
  private onErrorCallback: (err: string) => void;
  private socket: WebSocket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private fallbackRecognition: any = null;
  private _isListening: boolean = false;

  constructor(
    apiKey: string,
    onTranscript: (text: string, isFinal: boolean, isSpeechFinal?: boolean) => void,
    onError: (err: string) => void
  ) {
    this.apiKey = apiKey?.trim() || "";
    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;
  }

  get isListening(): boolean {
    return this._isListening;
  }

  async start(): Promise<void> {
    if (this._isListening) return;

    // If no valid Deepgram key, switch to browser SpeechRecognition fallback
    if (!this.apiKey || this.apiKey.length < 10) {
      this.startBrowserFallback();
      return;
    }

    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      const url =
        "wss://api.deepgram.com/v1/listen?model=nova-2&language=en-IN&smart_format=true&interim_results=true&endpointing=1500&utterance_end_ms=1500";

      // Protocol-based token or query parameter fallback for browser WebSockets
      const wsUrl = `${url}&token=${encodeURIComponent(this.apiKey)}`;
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this._isListening = true;
        if (!this.mediaStream) return;

        this.mediaRecorder = new MediaRecorder(this.mediaStream, {
          mimeType: "audio/webm",
        });

        this.mediaRecorder.ondataavailable = (event: BlobEvent) => {
          if (
            event.data.size > 0 &&
            this.socket &&
            this.socket.readyState === WebSocket.OPEN
          ) {
            this.socket.send(event.data);
          }
        };

        this.mediaRecorder.start(250);
      };

      this.socket.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          const transcript =
            data.channel?.alternatives?.[0]?.transcript || "";
          const isFinal = Boolean(data.is_final);
          const isSpeechFinal = Boolean(data.speech_final);
          if (transcript.trim()) {
            this.onTranscriptCallback(transcript, isFinal, isSpeechFinal);
          }
        } catch (parseErr) {
          console.warn("Deepgram WS parsing error:", parseErr);
        }
      };

      this.socket.onerror = (err) => {
        console.warn("Deepgram WebSocket error, falling back to browser STT:", err);
        this.stop();
        this.startBrowserFallback();
      };

      this.socket.onclose = () => {
        this._isListening = false;
      };
    } catch (micErr) {
      const msg = micErr instanceof Error ? micErr.message : "Microphone access denied";
      this.onErrorCallback(msg);
      this.startBrowserFallback();
    }
  }

  private startBrowserFallback(): void {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      this.onErrorCallback("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      this.fallbackRecognition = new SpeechRecognition();
      this.fallbackRecognition.continuous = true;
      this.fallbackRecognition.interimResults = true;
      this.fallbackRecognition.lang = "en-US";

      this.fallbackRecognition.onresult = (event: any) => {
        let interimTranscript = "";
        let finalTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0].transcript;
          } else {
            interimTranscript += item[0].transcript;
          }
        }

        if (finalTranscript.trim()) {
          this.onTranscriptCallback(finalTranscript.trim(), true);
        } else if (interimTranscript.trim()) {
          this.onTranscriptCallback(interimTranscript.trim(), false);
        }
      };

      this.fallbackRecognition.onerror = (err: any) => {
        console.warn("Browser SpeechRecognition error:", err);
      };

      this.fallbackRecognition.onend = () => {
        if (this._isListening) {
          try {
            this.fallbackRecognition.start();
          } catch {
            this._isListening = false;
          }
        }
      };

      this.fallbackRecognition.start();
      this._isListening = true;
    } catch (e) {
      console.error("Failed to start browser SpeechRecognition:", e);
      this.onErrorCallback("Microphone or recognition initialization failed.");
    }
  }

  stop(): void {
    this._isListening = false;

    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      try {
        this.mediaRecorder.stop();
      } catch {}
      this.mediaRecorder = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.socket) {
      try {
        this.socket.close();
      } catch {}
      this.socket = null;
    }

    if (this.fallbackRecognition) {
      try {
        this.fallbackRecognition.stop();
      } catch {}
      this.fallbackRecognition = null;
    }
  }
}

export function createDeepgramSTT(
  apiKey: string,
  onTranscript: (text: string, isFinal: boolean, isSpeechFinal?: boolean) => void,
  onError: (err: string) => void
): DeepgramSTT {
  return new DeepgramSTT(apiKey, onTranscript, onError);
}


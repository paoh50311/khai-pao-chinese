import type { AudioEngine } from '../types';

const clientAudioCache = new Map<string, string>();
let activeHtmlAudio: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

interface NativeAndroidTts {
  speak: (text: string, rate: number) => void;
  stop?: () => void;
}

function getNativeAndroidTts(): NativeAndroidTts | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as unknown as { AndroidTTS?: NativeAndroidTts }).AndroidTTS;
  return bridge && typeof bridge.speak === 'function' ? bridge : null;
}

export function isAndroidApkRuntime(): boolean {
  return getNativeAndroidTts() !== null;
}

export function stopCurrentSpeech() {
  if (activeHtmlAudio) {
    activeHtmlAudio.pause();
    activeHtmlAudio.currentTime = 0;
    activeHtmlAudio = null;
  }
  const nativeTts = getNativeAndroidTts();
  if (nativeTts?.stop) {
    try {
      nativeTts.stop();
    } catch {
      // Ignore native bridge stop error
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakWithBrowserTts(text: string, speed: 'normal' | 'slow' = 'normal'): Promise<void> {
  return new Promise((resolve) => {
    const nativeTts = getNativeAndroidTts();
    if (nativeTts) {
      try {
        nativeTts.speak(text, speed === 'slow' ? 0.58 : 0.92);
      } catch {
        // Fallback silently if Android TTS engine is unavailable
      }
      const approxMs = Math.min(4000, Math.max(450, text.length * (speed === 'slow' ? 320 : 190)));
      window.setTimeout(resolve, approxMs);
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.rate = speed === 'slow' ? 0.58 : 0.92;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice =
      voices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) utter.voice = zhVoice;

    utter.onend = () => resolve();
    utter.onerror = () => resolve();
    window.speechSynthesis.speak(utter);
  });
}

function playDataUrl(dataUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    stopCurrentSpeech();
    const audio = new Audio(dataUrl);
    activeHtmlAudio = audio;
    audio.onended = () => {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      reject(new Error('Audio element playback failed'));
    };
    audio.play().catch((err) => {
      if (activeHtmlAudio === audio) activeHtmlAudio = null;
      reject(err);
    });
  });
}

export async function playChineseAudio(
  text: string,
  options?: {
    speed?: 'normal' | 'slow';
    engine?: AudioEngine;
    voice?: 'Kore' | 'Puck';
  },
): Promise<{ usedEngine: AudioEngine }> {
  const clean = text.trim();
  if (!clean) return { usedEngine: 'browser' };

  const speed = options?.speed ?? 'normal';
  const engine = options?.engine ?? 'gemini';
  const voice = options?.voice ?? 'Kore';
  const cacheKey = `${voice}:${speed}:${clean}`;

  // Inside the standalone offline Android APK, speak immediately via native Android TextToSpeech
  if (engine === 'browser' || isAndroidApkRuntime()) {
    await speakWithBrowserTts(clean, speed);
    return { usedEngine: 'browser' };
  }

  const cached = clientAudioCache.get(cacheKey);
  if (cached) {
    try {
      await playDataUrl(cached);
      return { usedEngine: 'gemini' };
    } catch {
      await speakWithBrowserTts(clean, speed);
      return { usedEngine: 'browser' };
    }
  }

  try {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean, speed, voice }),
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!res.ok) {
      await speakWithBrowserTts(clean, speed);
      return { usedEngine: 'browser' };
    }

    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) {
      await speakWithBrowserTts(clean, speed);
      return { usedEngine: 'browser' };
    }

    const url = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
    clientAudioCache.set(cacheKey, url);
    await playDataUrl(url);
    return { usedEngine: 'gemini' };
  } catch {
    await speakWithBrowserTts(clean, speed);
    return { usedEngine: 'browser' };
  }
}

export function prefetchChineseAudio(texts: string[], engine: AudioEngine) {
  if (engine !== 'gemini' || isAndroidApkRuntime()) return;
  const unique = Array.from(new Set(texts.map((t) => t.trim()).filter(Boolean))).slice(0, 6);
  unique.forEach((text) => {
    const cacheKey = `Kore:normal:${text}`;
    if (clientAudioCache.has(cacheKey)) return;
    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, speed: 'normal', voice: 'Kore' }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { audioBase64?: string; mimeType?: string } | null) => {
        if (d?.audioBase64) {
          clientAudioCache.set(cacheKey, `data:${d.mimeType || 'audio/wav'};base64,${d.audioBase64}`);
        }
      })
      .catch(() => {});
  });
}

// Crisp tactile Web Audio sound effects matching the reference video
export function playSfx(type: 'tap' | 'correct' | 'wrong' | 'complete', enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const tone = (freq: number, start: number, dur: number, gainPeak: number, wave: OscillatorType = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  };

  if (type === 'tap') {
    tone(520, now, 0.06, 0.04, 'triangle');
  } else if (type === 'correct') {
    tone(587.33, now, 0.14, 0.12, 'triangle');
    tone(880, now + 0.08, 0.24, 0.14, 'triangle');
    tone(1174.66, now + 0.15, 0.32, 0.08, 'sine');
  } else if (type === 'wrong') {
    tone(310, now, 0.14, 0.1, 'triangle');
    tone(235, now + 0.11, 0.22, 0.1, 'triangle');
  } else if (type === 'complete') {
    tone(523.25, now, 0.16, 0.12, 'triangle');
    tone(659.25, now + 0.1, 0.16, 0.12, 'triangle');
    tone(783.99, now + 0.2, 0.18, 0.12, 'triangle');
    tone(1046.5, now + 0.32, 0.45, 0.15, 'triangle');
  }
}

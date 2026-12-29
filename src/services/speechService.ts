import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export interface SpeechResult {
  ok: boolean;
  warning?: string;
}

export interface AvailableVoice {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
}

export function isNativeSpeechPlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}

export function isSpeechSupported(): boolean {
  return isNativeSpeechPlatform() || isWebSpeechSupported();
}

export function getVoicesForLanguage(langPrefix = 'de'): AvailableVoice[] {
  if (!isWebSpeechSupported()) return [];
  const all = window.speechSynthesis.getVoices();
  const normalizedPrefix = langPrefix.toLowerCase().split('-')[0];
  return all
    .filter((v) => v.lang.toLowerCase().startsWith(normalizedPrefix))
    .map((v) => ({
      name: v.name,
      lang: v.lang,
      voiceURI: v.voiceURI,
      localService: v.localService,
    }));
}

export function getAllAvailableVoices(): AvailableVoice[] {
  if (!isWebSpeechSupported()) return [];
  return window.speechSynthesis.getVoices().map((v) => ({
    name: v.name,
    lang: v.lang,
    voiceURI: v.voiceURI,
    localService: v.localService,
  }));
}

let nativeSpeechToken = 0;

export function stopSpeech(): void {
  if (isNativeSpeechPlatform()) {
    nativeSpeechToken += 1;
    void TextToSpeech.stop().catch(() => undefined);
    return;
  }
  if (isWebSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export async function speakNativeTextAsync(options: {
  text: string;
  lang?: string;
  rate?: number;
  pitch?: number;
  slow?: boolean;
  volume?: number;
}): Promise<boolean> {
  const clean = options.text.trim();
  if (!clean || !isNativeSpeechPlatform()) return false;

  const targetLang = options.lang || 'de-DE';
  const baseRate = Math.min(2.0, Math.max(0.4, options.rate ?? 1.0));
  const finalRate = options.slow
    ? Math.max(0.45, Number((baseRate * 0.65).toFixed(2)))
    : baseRate;
  const pitch = Math.min(2.0, Math.max(0.5, options.pitch ?? 1.0));
  const volume = Math.min(1.0, Math.max(0.0, options.volume ?? 1.0));

  const myToken = nativeSpeechToken + 1;
  nativeSpeechToken = myToken;

  try {
    await TextToSpeech.speak({
      text: clean,
      lang: targetLang,
      rate: finalRate,
      pitch,
      volume,
    });
    return nativeSpeechToken === myToken;
  } catch {
    return false;
  }
}

export function speakText(options: {
  text: string;
  lang?: string;
  voiceName?: string;
  rate?: number;
  pitch?: number;
  slow?: boolean;
  repeat?: number;
  onError?: (warning: string) => void;
}): SpeechResult {
  const clean = options.text.trim();
  if (!clean) {
    return { ok: false, warning: 'لا يوجد نص متاح للنطق.' };
  }

  const targetLang = options.lang || 'de-DE';
  const baseRate = Math.min(2.0, Math.max(0.4, options.rate ?? 1.0));
  const finalRate = options.slow
    ? Math.max(0.45, Number((baseRate * 0.65).toFixed(2)))
    : baseRate;
  const repeatCount = Math.min(3, Math.max(1, options.repeat ?? 1));
  const pitch = Math.min(2.0, Math.max(0.5, options.pitch ?? 1.0));

  if (isNativeSpeechPlatform()) {
    const myToken = nativeSpeechToken + 1;
    nativeSpeechToken = myToken;

    void (async () => {
      try {
        await TextToSpeech.stop().catch(() => undefined);
        for (let i = 0; i < repeatCount; i += 1) {
          if (nativeSpeechToken !== myToken) return;
          await TextToSpeech.speak({
            text: clean,
            lang: targetLang,
            rate: finalRate,
            pitch,
            volume: 1.0,
          });
        }
      } catch {
        if (nativeSpeechToken === myToken) {
          options.onError?.(
            `تعذر تشغيل محرك النطق للغة (${targetLang}) على هذا الجهاز. تأكد من تثبيت حزمة الصوت من إعدادات الهاتف.`
          );
        }
      }
    })();

    return { ok: true };
  }

  if (!isWebSpeechSupported()) {
    return {
      ok: false,
      warning: 'متصفحك الحالي لا يدعم خدمة النطق الصوتي المباشر (Web Speech API).',
    };
  }

  const langPrefix = targetLang.toLowerCase().split('-')[0];
  const voices = window.speechSynthesis.getVoices();
  const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));

  let selectedVoice: SpeechSynthesisVoice | undefined;
  if (options.voiceName) {
    selectedVoice = voices.find(
      (v) => v.name === options.voiceName || v.voiceURI === options.voiceName
    );
  }
  if (!selectedVoice && matchingVoices.length > 0) {
    selectedVoice =
      matchingVoices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      matchingVoices[0];
  }

  window.speechSynthesis.cancel();

  for (let i = 0; i < repeatCount; i += 1) {
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = selectedVoice?.lang || targetLang;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = finalRate;
    utterance.pitch = pitch;
    window.speechSynthesis.speak(utterance);
  }

  if (voices.length > 0 && matchingVoices.length === 0) {
    return {
      ok: true,
      warning: `لم يتم العثور على حزمة صوت مثبتة للغة (${targetLang}) على هذا الجهاز؛ تم استخدام الصوت الافتراضي للنظام.`,
    };
  }

  return { ok: true };
}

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

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function getVoicesForLanguage(langPrefix = 'de'): AvailableVoice[] {
  if (!isSpeechSupported()) return [];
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
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices().map((v) => ({
    name: v.name,
    lang: v.lang,
    voiceURI: v.voiceURI,
    localService: v.localService,
  }));
}

export function stopSpeech(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(options: {
  text: string;
  lang?: string;
  voiceName?: string;
  rate?: number;
  slow?: boolean;
  repeat?: number;
}): SpeechResult {
  const clean = options.text.trim();
  if (!clean) {
    return { ok: false, warning: 'لا يوجد نص متاح للنطق.' };
  }
  if (!isSpeechSupported()) {
    return {
      ok: false,
      warning: 'متصفحك الحالي لا يدعم خدمة النطق الصوتي المباشر (Web Speech API).',
    };
  }

  const targetLang = options.lang || 'de-DE';
  const langPrefix = targetLang.toLowerCase().split('-')[0];
  const voices = window.speechSynthesis.getVoices();
  const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));

  let selectedVoice: SpeechSynthesisVoice | undefined;
  if (options.voiceName) {
    selectedVoice = voices.find((v) => v.name === options.voiceName || v.voiceURI === options.voiceName);
  }
  if (!selectedVoice && matchingVoices.length > 0) {
    selectedVoice =
      matchingVoices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      matchingVoices[0];
  }

  window.speechSynthesis.cancel();

  const baseRate = Math.min(2.0, Math.max(0.4, options.rate ?? 1.0));
  const finalRate = options.slow ? Math.max(0.45, Number((baseRate * 0.65).toFixed(2))) : baseRate;
  const repeatCount = Math.min(3, Math.max(1, options.repeat ?? 1));

  for (let i = 0; i < repeatCount; i += 1) {
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = selectedVoice?.lang || targetLang;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = finalRate;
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

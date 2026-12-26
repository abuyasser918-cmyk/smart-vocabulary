import { Repeat, Snail, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { speakText } from '../services/speechService';
import type { AppSettings } from '../types/vocab';

interface PronounceButtonProps {
  text: string;
  settings: AppSettings;
  label?: string;
  showExtendedControls?: boolean;
  onWarning?: (msg: string) => void;
  size?: 'sm' | 'md';
}

export function PronounceButton({
  text,
  settings,
  label,
  showExtendedControls = false,
  onWarning,
  size = 'sm',
}: PronounceButtonProps) {
  const [localWarn, setLocalWarn] = useState<string | null>(null);

  const handleSpeak = (slow: boolean, repeat: number) => {
    const res = speakText({
      text,
      lang: settings.speechLanguage || 'de-DE',
      voiceName: settings.voiceName,
      rate: settings.speechRate || 1.0,
      slow,
      repeat,
    });
    if (res.warning) {
      setLocalWarn(res.warning);
      onWarning?.(res.warning);
    } else {
      setLocalWarn(null);
    }
  };

  const btnBase =
    size === 'sm'
      ? 'px-2.5 py-1 text-[11px]'
      : 'px-3 py-1.5 text-xs';

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSpeak(false, 1);
        }}
        title="نطق بالسرعة الطبيعية"
        className={`inline-flex items-center gap-1.5 ${btnBase} font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0`}
      >
        <Volume2 className="w-3.5 h-3.5 shrink-0" />
        {label ? <span>{label}</span> : showExtendedControls ? <span>استماع</span> : null}
      </button>

      {showExtendedControls ? (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSpeak(true, 1);
            }}
            title="نطق بسرعة بطيئة"
            className={`inline-flex items-center gap-1 ${btnBase} font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0`}
          >
            <Snail className="w-3.5 h-3.5 shrink-0" />
            <span>بطيء</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSpeak(false, 2);
            }}
            title="تكرار النطق مرتين"
            className={`inline-flex items-center gap-1 ${btnBase} font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-blue-500 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0`}
          >
            <Repeat className="w-3.5 h-3.5 shrink-0" />
            <span>تكرار</span>
          </button>
        </>
      ) : null}

      {localWarn && !onWarning ? (
        <span className="text-xs text-amber-700 dark:text-amber-400">{localWarn}</span>
      ) : null}
    </div>
  );
}

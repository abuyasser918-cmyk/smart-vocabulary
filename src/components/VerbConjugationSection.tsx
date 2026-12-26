import { Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { AppSettings, VerbConjugation } from '../types/vocab';
import { PronounceButton } from './PronounceButton';

interface VerbConjugationSectionProps {
  conjugations: VerbConjugation[];
  settings: AppSettings;
  onSpeechWarning?: (msg: string) => void;
  onAuditVerbs?: () => Promise<void>;
  auditingVerbs?: boolean;
  onRegenerateSentence?: () => Promise<void>;
  regeneratingSentence?: boolean;
}

const TENSES = [
  'Präsens',
  'Präteritum',
  'Perfekt',
  'Plusquamperfekt',
  'Futur I',
  'Futur II',
] as const;

const PRONOUN_ROWS: Array<{ key: keyof VerbConjugation['tenses']['Präsens']; label: string }> = [
  { key: 'ich', label: 'ich' },
  { key: 'du', label: 'du' },
  { key: 'er', label: 'er' },
  { key: 'sie', label: 'sie (هي)' },
  { key: 'es', label: 'es' },
  { key: 'wir', label: 'wir' },
  { key: 'ihr', label: 'ihr' },
  { key: 'sie_pl', label: 'sie (هم)' },
  { key: 'Sie', label: 'Sie' },
];

export function VerbConjugationSection({
  conjugations,
  settings,
  onSpeechWarning,
  onAuditVerbs,
  auditingVerbs,
  onRegenerateSentence,
  regeneratingSentence,
}: VerbConjugationSectionProps) {
  const [selectedVerbIndex, setSelectedVerbIndex] = useState(0);
  const [selectedTense, setSelectedTense] = useState<(typeof TENSES)[number] | 'extra'>('Präsens');

  if (conjugations.length === 0 && !onAuditVerbs && !onRegenerateSentence) return null;

  const currentVerb =
    conjugations.length > 0
      ? conjugations[Math.min(selectedVerbIndex, conjugations.length - 1)]
      : null;

  return (
    <div className="p-3 sm:p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-2xs space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
            تصريفات الأفعال
          </h4>
          <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
            محفوظة وتُعاد استخدامها تلقائيًا
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onAuditVerbs ? (
            <button
              type="button"
              disabled={auditingVerbs || regeneratingSentence}
              onClick={() => void onAuditVerbs()}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-sky-700 hover:bg-sky-800 text-white rounded-md disabled:opacity-50 whitespace-nowrap"
            >
              {auditingVerbs ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              <span>استخراج الأفعال</span>
            </button>
          ) : null}

          {onRegenerateSentence ? (
            <button
              type="button"
              disabled={regeneratingSentence || auditingVerbs}
              onClick={() => void onRegenerateSentence()}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-800 dark:text-sky-200 rounded-md disabled:opacity-50 whitespace-nowrap"
            >
              {regeneratingSentence ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              <span>توليد جملة أخرى</span>
            </button>
          ) : null}

          {conjugations.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              {conjugations.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVerbIndex(idx)}
                  dir="ltr"
                  className={`px-2 py-0.5 text-[11px] font-medium font-latin rounded transition-colors whitespace-nowrap shrink-0 ${
                    idx === selectedVerbIndex
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {v.infinitive}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {conjugations.length === 0 ? (
        <div className="p-2.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-200 dark:border-slate-800">
          لا توجد أفعال مستخرجة لهذه الكلمة بعد. اضغط «استخراج الأفعال» لفحص الجملة الحالية.
        </div>
      ) : currentVerb ? (
        <>
          {/* Compact Verb Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
            <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-1 min-w-0">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">المصدر</div>
                <div className="font-bold font-latin text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                  {currentVerb.infinitive}
                </div>
              </div>
              <PronounceButton
                text={currentVerb.infinitive}
                settings={settings}
                size="sm"
                onWarning={onSpeechWarning}
              />
            </div>

            <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">المعنى السياقي</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentVerb.contextualMeaning || '—'}
              </div>
            </div>

            <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">نوع الفعل</div>
              <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {currentVerb.verbType || '—'}
              </div>
            </div>

            <div className="p-2 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 min-w-0">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">الفعل المساعد</div>
              <div className="font-bold font-latin text-slate-900 dark:text-slate-100 truncate" dir="ltr">
                {currentVerb.auxiliary || '—'}
              </div>
            </div>
          </div>

          {/* Tense & Mood Selector */}
          <div className="flex flex-wrap items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {TENSES.map((tense) => (
              <button
                key={tense}
                type="button"
                onClick={() => setSelectedTense(tense)}
                dir="ltr"
                className={`px-2 py-1 text-[11px] font-medium font-latin rounded-md transition-colors whitespace-nowrap ${
                  selectedTense === tense
                    ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tense}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedTense('extra')}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedTense === 'extra'
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              الصيغ الإضافية
            </button>
          </div>

          {selectedTense !== 'extra' ? (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
              <table className="w-full text-[11px] sm:text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-1 px-2.5 text-right text-[10px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      الضمير
                    </th>
                    <th className="py-1 px-2.5 text-left text-[10px] sm:text-[11px] font-semibold font-latin text-slate-600 dark:text-slate-300" dir="ltr">
                      {selectedTense}
                    </th>
                    <th className="py-1 px-2 text-center text-[10px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300 w-10">
                      نطق
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {PRONOUN_ROWS.map((row) => {
                    const formValue = currentVerb.tenses?.[selectedTense]?.[row.key] || '—';
                    const speechPhrase = `${row.key === 'sie_pl' ? 'sie' : row.key} ${formValue}`;
                    return (
                      <tr
                        key={row.key}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-1 px-2.5 font-latin text-[11px] font-semibold text-slate-500 dark:text-slate-400" dir="ltr">
                          {row.label}
                        </td>
                        <td className="py-1 px-2.5 font-latin text-xs text-slate-900 dark:text-slate-100" dir="ltr">
                          {formValue}
                        </td>
                        <td className="py-1 px-2 text-center">
                          {formValue !== '—' ? (
                            <PronounceButton
                              text={speechPhrase}
                              settings={settings}
                              size="sm"
                              onWarning={onSpeechWarning}
                            />
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Infinitiv, Partizip I, Partizip II */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {(['Infinitiv', 'Partizip I', 'Partizip II'] as const).map((k) => {
                  const val = currentVerb.extraForms?.[k] || '—';
                  return (
                    <div
                      key={k}
                      className="p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-latin text-slate-500 dark:text-slate-400" dir="ltr">
                          {k}
                        </div>
                        <div className="text-xs font-semibold font-latin text-slate-900 dark:text-slate-100 break-words" dir="ltr">
                          {val}
                        </div>
                      </div>
                      {val !== '—' ? (
                        <PronounceButton
                          text={val}
                          settings={settings}
                          size="sm"
                          onWarning={onSpeechWarning}
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Imperativ */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold font-latin text-slate-700 dark:text-slate-200" dir="ltr">
                  Imperativ
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-100 dark:divide-slate-800">
                  {(['du', 'ihr', 'Sie', 'wir'] as const).map((p) => {
                    const val = currentVerb.extraForms?.Imperativ?.[p] || '—';
                    return (
                      <div key={p} className="p-2 flex items-center justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="text-[10px] font-latin text-slate-500 dark:text-slate-400" dir="ltr">{p}</div>
                          <div className="text-xs font-latin text-slate-900 dark:text-slate-100 break-words" dir="ltr">{val}</div>
                        </div>
                        {val !== '—' ? (
                          <PronounceButton text={val} settings={settings} size="sm" onWarning={onSpeechWarning} />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Konjunktiv I & II */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {(['Konjunktiv I', 'Konjunktiv II'] as const).map((mood) => (
                  <div key={mood} className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    <div className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold font-latin text-slate-700 dark:text-slate-200" dir="ltr">
                      {mood}
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(['ich', 'du', 'er', 'wir', 'ihr', 'sie_pl'] as const).map((p) => {
                        const val = currentVerb.extraForms?.[mood]?.[p] || '—';
                        return (
                          <div key={p} className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-latin text-slate-500 dark:text-slate-400" dir="ltr">
                              {p === 'sie_pl' ? 'sie (Pl.)' : p}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-latin text-slate-900 dark:text-slate-100" dir="ltr">
                                {val}
                              </span>
                              {val !== '—' ? (
                                <PronounceButton
                                  text={`${p === 'sie_pl' ? 'sie' : p} ${val}`}
                                  settings={settings}
                                  size="sm"
                                  onWarning={onSpeechWarning}
                                />
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}

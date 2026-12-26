import { ArrowLeftRight, FolderOpen, Layers, Loader2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  fetchFolders,
  fetchTopics,
  transferWordsBetweenTargets,
} from '../services/vocabRepository';
import type { Folder, TargetType, Topic } from '../types/vocab';

interface TransferWordsModalProps {
  open: boolean;
  userId: string;
  sourceType: TargetType;
  sourceId: string;
  sourceName: string;
  wordIds: string[];
  onClose: () => void;
  onCompleted: (
    message: string,
    meta?: { mode: 'copy' | 'move'; removedWordIds: string[] }
  ) => void;
}

export function TransferWordsModal({
  open,
  userId,
  sourceType,
  sourceId,
  sourceName,
  wordIds,
  onClose,
  onCompleted,
}: TransferWordsModalProps) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  const [mode, setMode] = useState<'copy' | 'move'>('copy');
  const [destinationType, setDestinationType] = useState<TargetType>(sourceType);
  const [destinationId, setDestinationId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setMode('copy');
    setDestinationType(sourceType);
    setLoadingTargets(true);

    void Promise.all([fetchFolders(userId), fetchTopics(userId)])
      .then(([fList, tList]) => {
        setFolders(fList);
        setTopics(tList);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'تعذر تحميل المجلدات والموضوعات.');
      })
      .finally(() => {
        setLoadingTargets(false);
      });
  }, [open, userId, sourceType]);

  const availableDestinations = useMemo(() => {
    if (destinationType === 'مجلد') {
      return folders
        .filter((f) => !(sourceType === 'مجلد' && f.id === sourceId))
        .map((f) => ({ id: f.id, name: f.name, count: f.totalWords }));
    }
    return topics
      .filter((t) => !(sourceType === 'موضوع' && t.id === sourceId))
      .map((t) => ({ id: t.id, name: t.name, count: t.wordCount }));
  }, [destinationType, folders, topics, sourceType, sourceId]);

  useEffect(() => {
    if (availableDestinations.length > 0) {
      if (!availableDestinations.some((d) => d.id === destinationId)) {
        setDestinationId(availableDestinations[0].id);
      }
    } else {
      setDestinationId('');
    }
  }, [availableDestinations, destinationId]);

  if (!open) return null;

  const handleSubmit = async () => {
    if (!destinationId || wordIds.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await transferWordsBetweenTargets({
        userId,
        sourceType,
        sourceId,
        destinationType,
        destinationId,
        wordIds,
        mode,
      });
      const destName = availableDestinations.find((d) => d.id === destinationId)?.name ?? '';
      const parts: string[] = [];
      if (mode === 'copy') {
        parts.push(`تم نسخ ${res.transferredCount} كلمة إلى «${destName}»`);
      } else {
        parts.push(`تم نقل ${res.removedFromSourceCount} كلمة إلى «${destName}»`);
      }
      if (res.alreadyInDestinationCount > 0) {
        parts.push(`(${res.alreadyInDestinationCount} كلمة موجودة مسبقًا في الوجهة)`);
      }
      onCompleted(parts.join(' '), {
        mode,
        removedWordIds: res.removedWordIds,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تنفيذ عملية النقل أو النسخ.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-sky-700 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              نقل أو نسخ الكلمات ({wordIds.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error ? (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          <div className="text-xs text-slate-600 dark:text-slate-400">
            الوجهة الحالية: <strong className="text-slate-900 dark:text-slate-100">{sourceName}</strong>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              نوع الإجراء
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('copy')}
                className={`p-3 rounded-lg border text-right transition-colors ${
                  mode === 'copy'
                    ? 'border-sky-700 bg-sky-50/70 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-bold">نسخ / ربط</div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  تبقى الكلمات هنا وتُضاف للوجهة المختارة
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMode('move')}
                className={`p-3 rounded-lg border text-right transition-colors ${
                  mode === 'move'
                    ? 'border-sky-700 bg-sky-50/70 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                <div className="text-xs font-bold">نقل</div>
                <div className="text-[11px] opacity-80 mt-0.5">
                  تُزال من هنا وتُنقل للوجهة المختارة
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              نوع الوجهة
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDestinationType('مجلد')}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  destinationType === 'مجلد'
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <FolderOpen className="w-4 h-4" />
                <span>مجلد في كلماتي</span>
              </button>
              <button
                type="button"
                onClick={() => setDestinationType('موضوع')}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  destinationType === 'موضوع'
                    ? 'border-sky-700 bg-sky-700 text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>موضوع</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              اختر الوجهة
            </label>
            {loadingTargets ? (
              <div className="py-3 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جارٍ تحميل الوجهات...</span>
              </div>
            ) : availableDestinations.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                لا توجد {destinationType === 'مجلد' ? 'مجلدات' : 'موضوعات'} أخرى متاحة. أنشئ وجهة جديدة أولًا.
              </div>
            ) : (
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {availableDestinations.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.name} ({dest.count} كلمة)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={submitting || !destinationId || availableDestinations.length === 0}
            onClick={() => void handleSubmit()}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-50 rounded-lg"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowLeftRight className="w-3.5 h-3.5" />}
            <span>{mode === 'copy' ? 'تنفيذ النسخ' : 'تنفيذ النقل'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

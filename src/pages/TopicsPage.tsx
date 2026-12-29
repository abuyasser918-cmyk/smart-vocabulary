import { ArrowRight, Check, Layers, ListChecks, Loader2, PauseCircle, Pencil, PlayCircle, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatFirestoreErrorForUser } from '../supabase/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { TodayReviewListModal } from '../components/TodayReviewListModal';
import { UnifiedWordWorkspace } from '../components/UnifiedWordWorkspace';
import {
  createTopic,
  deleteTopicWithLinks,
  fetchTopics,
  setTopicStudying,
  updateTopicMeta,
} from '../services/vocabRepository';
import type { AppSettings, Topic } from '../types/vocab';

interface TopicsPageProps {
  userId: string;
  settings: AppSettings;
  isActive?: boolean;
  wordsVersion?: number;
  reviewsVersion?: number;
  onDataMutated?: (kind: 'scope' | 'words' | 'reviews') => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

export function TopicsPage({
  userId,
  settings,
  isActive = true,
  wordsVersion = 0,
  reviewsVersion = 0,
  onDataMutated,
  onOpenGrammarLesson,
}: TopicsPageProps) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [workspaceForceRefreshSeq, setWorkspaceForceRefreshSeq] = useState(0);
  const [workspaceReviewRefreshSeq, setWorkspaceReviewRefreshSeq] = useState(0);

  const selectedTopicRef = useRef(selectedTopic);
  selectedTopicRef.current = selectedTopic;
  const hasLoadedRef = useRef(false);
  const lastWordsVersionRef = useRef(wordsVersion);
  const lastReviewsVersionRef = useRef(reviewsVersion);

  const [showForm, setShowForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [studyingInput, setStudyingInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingTopicId, setTogglingTopicId] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<Topic | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reviewListTopic, setReviewListTopic] = useState<Topic | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTopics = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const list = await fetchTopics(userId);
      setTopics(list);
      setSelectedTopic((prev) => {
        let savedId: string | null = null;
        if (typeof window !== 'undefined') {
          try {
            savedId =
              localStorage.getItem('smart_vocab_active_topic_id') ||
              sessionStorage.getItem('smart_vocab_active_topic_id');
          } catch {
            savedId = null;
          }
        }
        const targetId = prev?.id ?? savedId;
        if (!targetId) return null;
        const matched = list.find((t) => t.id === targetId);
        if (!matched && !prev && typeof window !== 'undefined') {
          try {
            localStorage.removeItem('smart_vocab_active_topic_id');
            sessionStorage.removeItem('smart_vocab_active_topic_id');
          } catch {
            // Ignore
          }
        }
        return matched ?? prev;
      });
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر تحميل الموضوعات.'));
    } finally {
      if (!opts?.silent) {
        setLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    if (typeof window !== 'undefined' && selectedTopic) {
      try {
        localStorage.setItem('smart_vocab_active_topic_id', selectedTopic.id);
        sessionStorage.setItem('smart_vocab_active_topic_id', selectedTopic.id);
      } catch {
        // Ignore
      }
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (!isActive) return;

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      lastWordsVersionRef.current = wordsVersion;
      lastReviewsVersionRef.current = reviewsVersion;
      void loadTopics();
      return;
    }

    const wordsChanged = wordsVersion !== lastWordsVersionRef.current;
    const reviewsChanged = reviewsVersion !== lastReviewsVersionRef.current;
    if (!wordsChanged && !reviewsChanged) return;

    lastWordsVersionRef.current = wordsVersion;
    lastReviewsVersionRef.current = reviewsVersion;
    void loadTopics({ silent: true });

    if (selectedTopicRef.current) {
      if (wordsChanged) {
        setWorkspaceForceRefreshSeq((n) => n + 1);
      } else if (reviewsChanged) {
        setWorkspaceReviewRefreshSeq((n) => n + 1);
      }
    }
  }, [isActive, wordsVersion, reviewsVersion, loadTopics]);

  const openCreateForm = () => {
    setEditingTopic(null);
    setNameInput('');
    setDescInput('');
    setStudyingInput(false);
    setShowForm(true);
  };

  const openEditForm = (topic: Topic) => {
    setEditingTopic(topic);
    setNameInput(topic.name);
    setDescInput(topic.description);
    setStudyingInput(topic.isStudying);
    setShowForm(true);
  };

  const handleSaveTopic = async () => {
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setError('يرجى إدخال اسم الموضوع.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingTopic) {
        await updateTopicMeta(editingTopic, cleanName, descInput.trim());
      } else {
        await createTopic(userId, cleanName, descInput.trim(), studyingInput);
      }
      setShowForm(false);
      await loadTopics();
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حفظ الموضوع.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTopicStudying = async (topic: Topic) => {
    const nextValue = !topic.isStudying;
    setTogglingTopicId(topic.id);
    setError(null);
    try {
      await setTopicStudying(topic.id, nextValue);
      setTopics((prev) =>
        prev.map((t) =>
          t.id === topic.id ? { ...t, isStudying: nextValue, isStudyingExplicit: true } : t
        )
      );
      setSelectedTopic((prev) =>
        prev && prev.id === topic.id
          ? { ...prev, isStudying: nextValue, isStudyingExplicit: true }
          : prev
      );
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر تحديث حالة المذاكرة للموضوع.'));
    } finally {
      setTogglingTopicId(null);
    }
  };

  const handleDeleteTopic = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteTopicWithLinks(userId, confirmDelete.id);
      if (selectedTopic?.id === confirmDelete.id) {
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('smart_vocab_active_topic_id');
            sessionStorage.removeItem('smart_vocab_active_topic_id');
          } catch {
            // Ignore
          }
        }
        setSelectedTopic(null);
      }
      setConfirmDelete(null);
      await loadTopics();
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حذف الموضوع.'));
    } finally {
      setDeleting(false);
    }
  };

  if (selectedTopic) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  try {
                    localStorage.removeItem('smart_vocab_active_topic_id');
                    sessionStorage.removeItem('smart_vocab_active_topic_id');
                  } catch {
                    // Ignore
                  }
                }
                setSelectedTopic(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] rounded-lg text-[#64748B] dark:text-slate-200 hover:text-[#111827]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>كل الموضوعات</span>
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-[#111827] dark:text-slate-100">
                {selectedTopic.name}
              </h1>
              <p className="text-xs text-[#64748B] dark:text-slate-400 font-mono-num">
                عدد الكلمات: {selectedTopic.wordCount}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={togglingTopicId === selectedTopic.id}
            onClick={() => void handleToggleTopicStudying(selectedTopic)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              selectedTopic.isStudying
                ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                : 'bg-[#2563EB] hover:bg-blue-700 border-[#2563EB] text-white'
            } disabled:opacity-60`}
          >
            {togglingTopicId === selectedTopic.id ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : selectedTopic.isStudying ? (
              <PauseCircle className="w-3.5 h-3.5" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5" />
            )}
            <span>
              {selectedTopic.isStudying ? 'قيد المذاكرة · إيقاف مؤقت' : 'تفعيل وبدء المذاكرة'}
            </span>
          </button>
        </div>

        <UnifiedWordWorkspace
          key={selectedTopic.id}
          userId={userId}
          targetType="موضوع"
          targetId={selectedTopic.id}
          targetName={selectedTopic.name}
          settings={settings}
          isStudying={selectedTopic.isStudying}
          togglingStudying={togglingTopicId === selectedTopic.id}
          externalForceRefreshSeq={workspaceForceRefreshSeq}
          externalReviewRefreshSeq={workspaceReviewRefreshSeq}
          onToggleStudying={() => void handleToggleTopicStudying(selectedTopic)}
          onDataChanged={(kind) => {
            void loadTopics({ silent: true });
            onDataMutated?.(kind);
          }}
          onOpenGrammarLesson={onOpenGrammarLesson}
        />
      </div>
    );
  }

  const activeTopicsCount = topics.filter((t) => t.isStudying).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[#111827] dark:text-slate-100">
            الكلمات حسب الموضوع
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            أنشئ موضوعاتك الخاصة وصنّف المفردات داخلها، وفعّل الموضوعات التي تذاكرها حاليًا لتدخل في خطة اليوم.
            {topics.length > 0 ? (
              <span className="font-semibold text-[#2563EB] dark:text-blue-400 font-mono-num">
                {' '}
                (قيد المذاكرة: {activeTopicsCount} من {topics.length})
              </span>
            ) : null}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء موضوع جديد</span>
        </button>
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {showForm ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {editingTopic ? 'تعديل الموضوع' : 'موضوع جديد'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="اسم الموضوع (مثال: السفر، العمل، الصحة)"
              className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            />
            <input
              type="text"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="وصف مختصر (اختياري)"
              className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
            />
          </div>
          {!editingTopic ? (
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={studyingInput}
                onChange={(e) => setStudyingInput(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
              />
              <span>تفعيل مذاكرة هذا الموضوع في الخطة اليومية فورًا (يكون غير مفعّل افتراضيًا)</span>
            </label>
          ) : null}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveTopic()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>حفظ</span>
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <Layers className="w-8 h-8 mx-auto text-slate-400" />
          <div className="text-base font-semibold text-slate-800 dark:text-slate-200">
            لا توجد موضوعات حتى الآن
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            أنشئ أول موضوع لك للبدء في إضافة الكلمات وتنظيمها.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {topics.map((topic) => {
            const isToggling = togglingTopicId === topic.id;
            return (
              <div
                key={topic.id}
                className={`bg-white dark:bg-slate-900 border rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                  topic.isStudying
                    ? 'border-[#A7F3D0] dark:border-emerald-800/80 hover:border-[#059669]'
                    : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB]'
                }`}
              >
                <div
                  className="space-y-1 cursor-pointer"
                  onClick={() => setSelectedTopic(topic)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100 leading-snug line-clamp-1">
                      {topic.name}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                        topic.isStudying
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#059669] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                          : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-400 border border-[#E2E8F0] dark:border-slate-700'
                      }`}
                    >
                      {topic.isStudying ? 'قيد المذاكرة' : 'مؤجل'}
                    </span>
                  </div>
                  {topic.description ? (
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-1">
                      {topic.description}
                    </p>
                  ) : null}
                  <div className="text-[11px] text-[#64748B] dark:text-slate-300 font-mono-num pt-0.5">
                    {topic.wordCount} كلمة
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-[#F1F5F9] dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => void handleToggleTopicStudying(topic)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap ${
                        topic.isStudying
                          ? 'bg-[#F8FAFC] dark:bg-slate-950 border-[#E2E8F0] dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#D97706] hover:text-[#D97706] dark:hover:text-amber-300'
                          : 'bg-[#2563EB] hover:bg-blue-700 border-[#2563EB] text-white'
                      } disabled:opacity-60`}
                    >
                      {isToggling ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : topic.isStudying ? (
                        <PauseCircle className="w-3 h-3" />
                      ) : (
                        <PlayCircle className="w-3 h-3" />
                      )}
                      <span>{topic.isStudying ? 'إيقاف' : 'مذاكرة'}</span>
                    </button>
                    {topic.wordCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => setReviewListTopic(topic)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#111827] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                      >
                        <ListChecks className="w-3 h-3 text-[#2563EB] dark:text-blue-400" />
                        <span>اليوم</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400 hover:underline px-1 py-0.5 whitespace-nowrap"
                    >
                      فتح
                    </button>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(topic)}
                      title="تعديل اسم الموضوع"
                      className="p-1 text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-blue-400 rounded"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(topic)}
                      title="حذف الموضوع"
                      className="p-1 text-[#94A3B8] hover:text-[#E11D48] rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="حذف الموضوع"
        description={`هل أنت متأكد من حذف موضوع «${confirmDelete?.name}»؟ ستُزال روابط الكلمات بهذا الموضوع، بينما تبقى الكلمات المرتبطة بموضوعات أو مجلدات أخرى محفوظة.`}
        busy={deleting}
        onConfirm={() => void handleDeleteTopic()}
        onCancel={() => setConfirmDelete(null)}
      />

      {(() => {
        const activeReviewTopic = reviewListTopic
          ? topics.find((t) => t.id === reviewListTopic.id) ?? reviewListTopic
          : null;
        return activeReviewTopic ? (
          <TodayReviewListModal
            open={Boolean(activeReviewTopic)}
            userId={userId}
            targetType="موضوع"
            targetId={activeReviewTopic.id}
            targetName={activeReviewTopic.name}
            settings={settings}
            isStudying={activeReviewTopic.isStudying}
            togglingStudying={togglingTopicId === activeReviewTopic.id}
            onClose={() => setReviewListTopic(null)}
            onToggleStudying={() => void handleToggleTopicStudying(activeReviewTopic)}
            onDataMutated={(kind) => {
              void loadTopics({ silent: true });
              onDataMutated?.(kind);
            }}
            onOpenGrammarLesson={onOpenGrammarLesson}
          />
        ) : null;
      })()}
    </div>
  );
}

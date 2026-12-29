import { ArrowRight, Check, FolderOpen, ListChecks, Loader2, PauseCircle, Pencil, PlayCircle, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { formatFirestoreErrorForUser } from '../supabase/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DashboardMetricsGrid } from '../components/DashboardMetricsGrid';
import { TodayReviewListModal } from '../components/TodayReviewListModal';
import { UnifiedWordWorkspace } from '../components/UnifiedWordWorkspace';
import {
  createFolder,
  deleteFolderWithLinks,
  fetchFolders,
  setFolderStudying,
  updateFolderMeta,
} from '../services/vocabRepository';
import type { AppSettings, Folder } from '../types/vocab';

interface MyWordsPageProps {
  userId: string;
  settings: AppSettings;
  isActive?: boolean;
  wordsVersion?: number;
  reviewsVersion?: number;
  onDataMutated?: (kind: 'scope' | 'words' | 'reviews') => void;
  onOpenGrammarLesson?: (lessonId: string) => void;
}

export function MyWordsPage({
  userId,
  settings,
  isActive = true,
  wordsVersion = 0,
  reviewsVersion = 0,
  onDataMutated,
  onOpenGrammarLesson,
}: MyWordsPageProps) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [liveDueWords, setLiveDueWords] = useState<number | null>(null);
  const [workspaceForceRefreshSeq, setWorkspaceForceRefreshSeq] = useState(0);
  const [workspaceReviewRefreshSeq, setWorkspaceReviewRefreshSeq] = useState(0);

  const selectedFolderRef = useRef(selectedFolder);
  selectedFolderRef.current = selectedFolder;
  const hasLoadedRef = useRef(false);
  const lastWordsVersionRef = useRef(wordsVersion);
  const lastReviewsVersionRef = useRef(reviewsVersion);

  const [showForm, setShowForm] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [studyingInput, setStudyingInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingFolderId, setTogglingFolderId] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<Folder | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reviewListFolder, setReviewListFolder] = useState<Folder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFolders = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const list = await fetchFolders(userId);
      setFolders(list);
      setSelectedFolder((prev) => {
        let savedId: string | null = null;
        if (typeof window !== 'undefined') {
          try {
            savedId =
              localStorage.getItem('smart_vocab_active_folder_id') ||
              sessionStorage.getItem('smart_vocab_active_folder_id');
          } catch {
            savedId = null;
          }
        }
        const targetId = prev?.id ?? savedId;
        if (!targetId) return null;
        const matched = list.find((f) => f.id === targetId);
        if (!matched && !prev && typeof window !== 'undefined') {
          try {
            localStorage.removeItem('smart_vocab_active_folder_id');
            sessionStorage.removeItem('smart_vocab_active_folder_id');
          } catch {
            // Ignore storage errors
          }
        }
        return matched ?? prev;
      });
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر تحميل المجلدات.'));
    } finally {
      if (!opts?.silent) {
        setLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    if (typeof window !== 'undefined' && selectedFolder) {
      try {
        localStorage.setItem('smart_vocab_active_folder_id', selectedFolder.id);
        sessionStorage.setItem('smart_vocab_active_folder_id', selectedFolder.id);
      } catch {
        // Ignore storage errors
      }
    }
  }, [selectedFolder]);

  useEffect(() => {
    if (!isActive) return;

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      lastWordsVersionRef.current = wordsVersion;
      lastReviewsVersionRef.current = reviewsVersion;
      void loadFolders();
      return;
    }

    const wordsChanged = wordsVersion !== lastWordsVersionRef.current;
    const reviewsChanged = reviewsVersion !== lastReviewsVersionRef.current;
    if (!wordsChanged && !reviewsChanged) return;

    lastWordsVersionRef.current = wordsVersion;
    lastReviewsVersionRef.current = reviewsVersion;
    void loadFolders({ silent: true });

    if (selectedFolderRef.current) {
      if (wordsChanged) {
        setWorkspaceForceRefreshSeq((n) => n + 1);
      } else if (reviewsChanged) {
        setWorkspaceReviewRefreshSeq((n) => n + 1);
      }
    }
  }, [isActive, wordsVersion, reviewsVersion, loadFolders]);

  const openCreateForm = () => {
    setEditingFolder(null);
    setNameInput('');
    setDescInput('');
    setStudyingInput(false);
    setShowForm(true);
  };

  const openEditForm = (folder: Folder) => {
    setEditingFolder(folder);
    setNameInput(folder.name);
    setDescInput(folder.description);
    setStudyingInput(folder.isStudying);
    setShowForm(true);
  };

  const handleSaveFolder = async () => {
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setError('يرجى إدخال اسم المجلد.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingFolder) {
        await updateFolderMeta(editingFolder, cleanName, descInput.trim());
      } else {
        await createFolder(userId, cleanName, descInput.trim(), studyingInput);
      }
      setShowForm(false);
      await loadFolders();
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حفظ المجلد.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFolderStudying = async (folder: Folder) => {
    const nextValue = !folder.isStudying;
    setTogglingFolderId(folder.id);
    setError(null);
    try {
      await setFolderStudying(folder.id, nextValue);
      setFolders((prev) =>
        prev.map((f) =>
          f.id === folder.id ? { ...f, isStudying: nextValue, isStudyingExplicit: true } : f
        )
      );
      setSelectedFolder((prev) =>
        prev && prev.id === folder.id
          ? { ...prev, isStudying: nextValue, isStudyingExplicit: true }
          : prev
      );
      if (!nextValue) {
        setLiveDueWords(0);
      } else {
        setLiveDueWords(null);
      }
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر تحديث حالة المذاكرة للمجلد.'));
    } finally {
      setTogglingFolderId(null);
    }
  };

  const handleDeleteFolder = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteFolderWithLinks(userId, confirmDelete.id);
      if (selectedFolder?.id === confirmDelete.id) {
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('smart_vocab_active_folder_id');
            sessionStorage.removeItem('smart_vocab_active_folder_id');
          } catch {
            // Ignore
          }
        }
        setSelectedFolder(null);
      }
      setConfirmDelete(null);
      await loadFolders();
      onDataMutated?.('scope');
    } catch (err) {
      setError(formatFirestoreErrorForUser(err, 'تعذر حذف المجلد.'));
    } finally {
      setDeleting(false);
    }
  };

  if (selectedFolder) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  try {
                    localStorage.removeItem('smart_vocab_active_folder_id');
                    sessionStorage.removeItem('smart_vocab_active_folder_id');
                  } catch {
                    // Ignore
                  }
                }
                setLiveDueWords(null);
                setSelectedFolder(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] rounded-lg text-[#64748B] dark:text-slate-200 hover:text-[#111827]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>كل المجلدات</span>
            </button>
            <div>
              <h1 className="text-xl font-extrabold text-[#111827] dark:text-slate-100">
                {selectedFolder.name}
              </h1>
              {selectedFolder.description ? (
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  {selectedFolder.description}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            disabled={togglingFolderId === selectedFolder.id}
            onClick={() => void handleToggleFolderStudying(selectedFolder)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              selectedFolder.isStudying
                ? 'bg-[#ECFDF5] dark:bg-emerald-950/40 border-[#A7F3D0] dark:border-emerald-800 text-[#059669] dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                : 'bg-[#2563EB] hover:bg-blue-700 border-[#2563EB] text-white'
            } disabled:opacity-60`}
          >
            {togglingFolderId === selectedFolder.id ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : selectedFolder.isStudying ? (
              <PauseCircle className="w-3.5 h-3.5" />
            ) : (
              <PlayCircle className="w-3.5 h-3.5" />
            )}
            <span>
              {selectedFolder.isStudying ? 'قيد المذاكرة · إيقاف مؤقت' : 'تفعيل وبدء المذاكرة'}
            </span>
          </button>
        </div>

        {/* Independent Folder Dashboard */}
        <DashboardMetricsGrid
          subtitle={`إحصائيات مجلد «${selectedFolder.name}» المستقلة`}
          metrics={{
            totalWords: selectedFolder.totalWords,
            learnedWords: selectedFolder.learnedWords,
            strongWords: selectedFolder.strongWords,
            weakWords: selectedFolder.weakWords,
            unlearnedWords: selectedFolder.unlearnedWords,
            learningWords: selectedFolder.learningWords,
            dueWords: selectedFolder.isStudying
              ? liveDueWords ?? selectedFolder.dueWords
              : 0,
          }}
        />

        <UnifiedWordWorkspace
          key={selectedFolder.id}
          userId={userId}
          targetType="مجلد"
          targetId={selectedFolder.id}
          targetName={selectedFolder.name}
          settings={settings}
          isStudying={selectedFolder.isStudying}
          togglingStudying={togglingFolderId === selectedFolder.id}
          externalForceRefreshSeq={workspaceForceRefreshSeq}
          externalReviewRefreshSeq={workspaceReviewRefreshSeq}
          onToggleStudying={() => void handleToggleFolderStudying(selectedFolder)}
          onDataChanged={(kind) => {
            void loadFolders({ silent: true });
            onDataMutated?.(kind);
          }}
          onDailyPlanUpdated={(meta) => setLiveDueWords(meta.scheduledDueTotal)}
          onOpenGrammarLesson={onOpenGrammarLesson}
        />
      </div>
    );
  }

  const activeFoldersCount = folders.filter((f) => f.isStudying).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[#111827] dark:text-slate-100">
            كلماتي
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            مجلداتك الشخصية لإضافة المفردات ومتابعة إحصائيات كل مجلد، مع تحديد المجلدات التي تذاكرها حاليًا لتدخل في الخطة اليومية.
            {folders.length > 0 ? (
              <span className="font-semibold text-[#2563EB] dark:text-blue-400 font-mono-num">
                {' '}
                (قيد المذاكرة: {activeFoldersCount} من {folders.length})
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
          <span>إنشاء مجلد جديد</span>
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
              {editingFolder ? 'تعديل المجلد' : 'مجلد جديد'}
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
              placeholder="اسم المجلد (مثال: كلمات الأسبوع، مستوى A1)"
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
          {!editingFolder ? (
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={studyingInput}
                onChange={(e) => setStudyingInput(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
              />
              <span>تفعيل مذاكرة هذا المجلد في الخطة اليومية فورًا (يكون غير مفعّل افتراضيًا)</span>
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
              onClick={() => void handleSaveFolder()}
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
            <div key={n} className="h-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : folders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-3">
          <FolderOpen className="w-8 h-8 mx-auto text-slate-400" />
          <div className="text-base font-semibold text-slate-800 dark:text-slate-200">
            لا توجد مجلدات حتى الآن
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            أنشئ مجلدك الأول لإضافة كلماتك وحفظها بشكل دائم.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {folders.map((folder) => {
            const mastery =
              folder.totalWords > 0
                ? Math.round((folder.strongWords / folder.totalWords) * 100)
                : 0;
            const isToggling = togglingFolderId === folder.id;
            return (
              <div
                key={folder.id}
                className={`bg-white dark:bg-slate-900 border rounded-xl p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                  folder.isStudying
                    ? 'border-[#A7F3D0] dark:border-emerald-800/80 hover:border-[#059669]'
                    : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB]'
                }`}
              >
                <div
                  className="space-y-1 cursor-pointer"
                  onClick={() => {
                    setLiveDueWords(null);
                    setSelectedFolder(folder);
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#111827] dark:text-slate-100 leading-snug line-clamp-1">
                      {folder.name}
                    </h3>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                        folder.isStudying
                          ? 'bg-[#ECFDF5] dark:bg-emerald-950/50 text-[#059669] dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800'
                          : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-400 border border-[#E2E8F0] dark:border-slate-700'
                      }`}
                    >
                      {folder.isStudying ? 'قيد المذاكرة' : 'مؤجل'}
                    </span>
                  </div>
                  {folder.description ? (
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400 line-clamp-1">
                      {folder.description}
                    </p>
                  ) : null}
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-300 font-mono-num pt-0.5">
                    <span>{folder.totalWords} كلمة</span>
                    <span aria-hidden="true">·</span>
                    <span>إتقان {mastery}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-2.5 border-t border-[#F1F5F9] dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => void handleToggleFolderStudying(folder)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors whitespace-nowrap ${
                        folder.isStudying
                          ? 'bg-[#F8FAFC] dark:bg-slate-950 border-[#E2E8F0] dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#D97706] hover:text-[#D97706] dark:hover:text-amber-300'
                          : 'bg-[#2563EB] hover:bg-blue-700 border-[#2563EB] text-white'
                      } disabled:opacity-60`}
                    >
                      {isToggling ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : folder.isStudying ? (
                        <PauseCircle className="w-3 h-3" />
                      ) : (
                        <PlayCircle className="w-3 h-3" />
                      )}
                      <span>{folder.isStudying ? 'إيقاف' : 'مذاكرة'}</span>
                    </button>
                    {folder.totalWords > 0 ? (
                      <button
                        type="button"
                        onClick={() => setReviewListFolder(folder)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#111827] dark:text-slate-200 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                      >
                        <ListChecks className="w-3 h-3 text-[#2563EB] dark:text-blue-400" />
                        <span>
                          اليوم{folder.isStudying && folder.dueWords > 0 ? ` (${folder.dueWords})` : ''}
                        </span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setLiveDueWords(null);
                        setSelectedFolder(folder);
                      }}
                      className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400 hover:underline px-1 py-0.5 whitespace-nowrap"
                    >
                      فتح
                    </button>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(folder)}
                      title="تعديل اسم المجلد"
                      className="p-1 text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-blue-400 rounded"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(folder)}
                      title="حذف المجلد"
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
        title="حذف المجلد"
        description={`هل أنت متأكد من حذف مجلد «${confirmDelete?.name}»؟ ستُزال روابط الكلمات بهذا المجلد، بينما تبقى الكلمات المرتبطة بمجلدات أو موضوعات أخرى محفوظة.`}
        busy={deleting}
        onConfirm={() => void handleDeleteFolder()}
        onCancel={() => setConfirmDelete(null)}
      />

      {(() => {
        const activeReviewFolder = reviewListFolder
          ? folders.find((f) => f.id === reviewListFolder.id) ?? reviewListFolder
          : null;
        return activeReviewFolder ? (
          <TodayReviewListModal
            open={Boolean(activeReviewFolder)}
            userId={userId}
            targetType="مجلد"
            targetId={activeReviewFolder.id}
            targetName={activeReviewFolder.name}
            settings={settings}
            isStudying={activeReviewFolder.isStudying}
            togglingStudying={togglingFolderId === activeReviewFolder.id}
            onClose={() => setReviewListFolder(null)}
            onToggleStudying={() => void handleToggleFolderStudying(activeReviewFolder)}
            onDataMutated={(kind) => {
              void loadFolders({ silent: true });
              onDataMutated?.(kind);
            }}
            onOpenGrammarLesson={onOpenGrammarLesson}
          />
        ) : null;
      })()}
    </div>
  );
}

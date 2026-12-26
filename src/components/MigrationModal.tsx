import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MigrationStatusApiResponse, MigrationVerificationReport } from '../services/apiClient';
import {
  downloadMigrationDumpJson,
  executeMigrationToSupabase,
  exportFirestoreDataReadOnly,
  fetchSupabaseMigrationStatus,
  parseMigrationDumpFile,
  type FirestoreMigrationDump,
} from '../services/firestoreMigrationClient';
import { formatDbErrorForUser } from '../supabase/client';

interface MigrationModalProps {
  open: boolean;
  supabaseUid: string;
  onClose: () => void;
  onMigrationCompleted: () => void;
}

export function MigrationModal({
  open,
  supabaseUid,
  onClose,
  onMigrationCompleted,
}: MigrationModalProps) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState<MigrationStatusApiResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exportedDump, setExportedDump] = useState<FirestoreMigrationDump | null>(null);
  const [report, setReport] = useState<MigrationVerificationReport | null>(null);

  const loadDbStatus = async () => {
    setStatusLoading(true);
    try {
      const s = await fetchSupabaseMigrationStatus();
      setDbStatus(s);
    } catch (err) {
      setError(formatDbErrorForUser(err, 'تعذر فحص حالة قاعدة بيانات Supabase الحالية.'));
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setError(null);
      void loadDbStatus();
    }
  }, [open]);

  if (!open) return null;

  const runLiveExportAndImport = async () => {
    setBusy(true);
    setError(null);
    setReport(null);
    try {
      const dump = await exportFirestoreDataReadOnly((msg) => setProgressLabel(msg));
      setExportedDump(dump);
      setProgressLabel('جارٍ كتابة جميع السجلات والروابط وبيانات FSRS إلى Supabase والتحقق من تطابقها 100%...');
      const res = await executeMigrationToSupabase(dump, supabaseUid);
      setReport(res);
      setProgressLabel(null);
      await loadDbStatus();
      onMigrationCompleted();
    } catch (err) {
      setProgressLabel(null);
      setError(formatDbErrorForUser(err, 'حدث خطأ أثناء نقل البيانات من Firebase إلى Supabase.'));
    } finally {
      setBusy(false);
    }
  };

  const handleOnlyExportBackup = async () => {
    setBusy(true);
    setError(null);
    try {
      const dump = await exportFirestoreDataReadOnly((msg) => setProgressLabel(msg));
      setExportedDump(dump);
      downloadMigrationDumpJson(dump);
      setProgressLabel(null);
    } catch (err) {
      setProgressLabel(null);
      setError(formatDbErrorForUser(err, 'تعذر تنزيل نسخة Firebase الاحتياطية.'));
    } finally {
      setBusy(false);
    }
  };

  const handleUploadBackupFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setReport(null);
    try {
      setProgressLabel('جارٍ قراءة ملف النسخة الاحتياطية...');
      const dump = await parseMigrationDumpFile(file);
      setExportedDump(dump);
      setProgressLabel('جارٍ استيراد جميع السجلات إلى Supabase والتحقق من المطابقة...');
      const res = await executeMigrationToSupabase(dump, supabaseUid);
      setReport(res);
      setProgressLabel(null);
      await loadDbStatus();
      onMigrationCompleted();
    } catch (err) {
      setProgressLabel(null);
      setError(formatDbErrorForUser(err, 'تعذر استيراد ملف النسخة الاحتياطية.'));
    } finally {
      setBusy(false);
    }
  };

  const handleReRunLoadedDump = async () => {
    if (!exportedDump) return;
    setBusy(true);
    setError(null);
    try {
      setProgressLabel('جارٍ إعادة التحقق والمزامنة 1:1 مع Supabase...');
      const res = await executeMigrationToSupabase(exportedDump, supabaseUid);
      setReport(res);
      setProgressLabel(null);
      await loadDbStatus();
      onMigrationCompleted();
    } catch (err) {
      setProgressLabel(null);
      setError(formatDbErrorForUser(err, 'تعذر إعادة التحقق من الترحيل.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl shadow-xl overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-[#111827] dark:text-slate-100">
                نقل البيانات والتحقق 1:1 من Firebase إلى Supabase
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                يقرأ قاعدة Firebase الأصلية فقط دون تعديلها أو حذفها، وينقل كل السجلات والمعرفات وحالات FSRS كما هي.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Current Supabase status summary */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>حالة قاعدة بيانات Supabase الحالية</span>
              </div>
              <button
                type="button"
                onClick={() => void loadDbStatus()}
                disabled={statusLoading || busy}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
              >
                <RefreshCw className={`w-3 h-3 ${statusLoading ? 'animate-spin' : ''}`} />
                <span>فحص</span>
              </button>
            </div>

            {statusLoading && !dbStatus ? (
              <div className="text-xs text-slate-500">جارٍ فحص الجداول...</div>
            ) : dbStatus ? (
              !dbStatus.configured ? (
                <div className="text-xs text-rose-700 dark:text-rose-400">
                  مفتاح الخادم السري (SUPABASE_SECRET_KEY) غير مضاف بعد في إعدادات Secrets. أضفه أولًا لتفعيل النقل.
                </div>
              ) : (
                <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap gap-x-4 gap-y-1">
                  <span>إجمالي الصفوف في Supabase: <strong className="font-mono-num">{dbStatus.totalRows}</strong></span>
                  <span>المجلدات: <strong className="font-mono-num">{dbStatus.counts.folders ?? 0}</strong></span>
                  <span>الكلمات: <strong className="font-mono-num">{dbStatus.counts.words ?? 0}</strong></span>
                  <span>المعاني: <strong className="font-mono-num">{dbStatus.counts.meanings ?? 0}</strong></span>
                  <span>الارتباطات: <strong className="font-mono-num">{dbStatus.counts.word_links ?? 0}</strong></span>
                  <span>حالات FSRS: <strong className="font-mono-num">{dbStatus.counts.learning_states ?? 0}</strong></span>
                  <span>سجلات المراجعة: <strong className="font-mono-num">{dbStatus.counts.review_logs ?? 0}</strong></span>
                </div>
              )
            ) : null}
          </div>

          {error ? (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : null}

          {progressLabel ? (
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200 flex items-center gap-2.5">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{progressLabel}</span>
            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void runLiveExportAndImport()}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 rounded-xl transition-colors"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              <span>1. نقل مباشر الآن من Firebase (قراءة فقط)</span>
            </button>

            <button
              type="button"
              onClick={() => void handleOnlyExportBackup()}
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 rounded-xl transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>تنزيل نسخة JSON احتياطية من Firebase</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] rounded-lg cursor-pointer transition-colors">
              <FileUp className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <span>أو استيراد من ملف JSON احتياطي</span>
              <input
                type="file"
                accept="application/json,.json"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void handleUploadBackupFile(file);
                }}
                className="hidden"
              />
            </label>

            {exportedDump ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadMigrationDumpJson(exportedDump)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>حفظ النسخة المقروءة</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleReRunLoadedDump()}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة التحقق</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Parity Verification Report */}
          {report ? (
            <div className="space-y-3 pt-2">
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  report.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                }`}
              >
                {report.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="font-bold text-sm">
                    {report.ok
                      ? 'اكتمل النقل والتحقق بنجاح تام 100% دون فقدان أي بيانات'
                      : 'اكتمل النقل مع وجود ملاحظات تحتاج لمراجعتك أدناه'}
                  </div>
                  <div>
                    تم فحص ومطابقة{' '}
                    <strong className="font-mono-num">{report.fsrsVerifiedCount}</strong>{' '}
                    حالة تعلم FSRS بدقة الملي ثانية (فروقات: {report.fsrsMismatches.length})
                    {report.pushMigratedKeys > 0
                      ? ` · تم ربط ${report.pushMigratedKeys} سجل إشعارات بالحساب الجديد`
                      : ''}
                    .
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2.5 text-right font-semibold">الجدول</th>
                      <th className="px-3.5 py-2.5 text-center font-semibold">في Firebase</th>
                      <th className="px-3.5 py-2.5 text-center font-semibold">في Supabase</th>
                      <th className="px-3.5 py-2.5 text-center font-semibold">التطابق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {report.parity.map((row) => (
                      <tr key={row.table} className="bg-white dark:bg-slate-900">
                        <td className="px-3.5 py-2 font-medium text-slate-800 dark:text-slate-200">
                          <div>{row.label}</div>
                          {row.note ? (
                            <div className="text-[11px] text-slate-500">{row.note}</div>
                          ) : null}
                        </td>
                        <td className="px-3.5 py-2 text-center font-mono-num">{row.sourceCount}</td>
                        <td className="px-3.5 py-2 text-center font-mono-num">{row.targetCount}</td>
                        <td className="px-3.5 py-2 text-center">
                          {row.matched ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">متطابق</span>
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400 font-bold">غير متطابق</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {report.warnings.length > 0 || report.fsrsMismatches.length > 0 ? (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  {[...report.warnings, ...report.fsrsMismatches].map((w, i) => (
                    <div key={i}>• {w}</div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 rounded-lg disabled:opacity-50"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}

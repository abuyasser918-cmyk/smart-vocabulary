import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'secondary' | 'primary';
}

export function PWAInstallButton({ variant = 'secondary' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'primary'
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0'
      : 'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#111827] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#2563EB] rounded-lg transition-colors whitespace-nowrap shrink-0';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={baseClass}
      >
        <Download className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={baseClass}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
          <span>تثبيت على iPhone</span>
        </button>

        {showIOSGuide ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[1px]"
          >
            <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl shadow-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3
                    id="ios-pwa-guide-title"
                    className="text-base font-bold text-[#111827] dark:text-slate-100"
                  >
                    تثبيت التطبيق على iPhone وiPad
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    يعمل التطبيق في نافذة مستقلة دون شريط Safari عند إضافته للشاشة الرئيسية.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="p-1 text-[#94A3B8] hover:text-[#111827] dark:hover:text-slate-200 rounded-md"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-xs text-[#111827] dark:text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F4F6F9] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800">
                  <Share className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    1. افتح التطبيق في متصفح <strong>Safari</strong> ثم اضغط على زر{' '}
                    <strong>المشاركة (Share)</strong> في شريط المتصفح.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F4F6F9] dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800">
                  <PlusSquare className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    2. مرّر للأسفل واختر{' '}
                    <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong> ثم اضغط{' '}
                    <strong>إضافة (Add)</strong>.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
              >
                فهمت
              </button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  return null;
}

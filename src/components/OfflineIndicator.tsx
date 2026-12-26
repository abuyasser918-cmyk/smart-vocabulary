import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#111827] dark:bg-slate-800 text-white border border-slate-700 shadow-lg text-xs font-medium"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>وضع عدم الاتصال — يتم استخدام الملفات والبيانات المخزنة مؤقتًا</span>
    </div>
  );
}

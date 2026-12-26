import React from 'react';
import { formatFirestoreErrorForUser } from '../supabase/client';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: formatFirestoreErrorForUser(error, 'حدث خطأ غير متوقع في التطبيق.'),
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h1 className="text-xl font-bold text-rose-700 dark:text-rose-400">
              تعذر عرض هذه الصفحة
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              حدث خلل مؤقت أثناء تحميل البيانات أو الاتصال بقاعدة البيانات. يمكنك إعادة المحاولة دون فقدان بياناتك المحفوظة.
            </p>
            <div className="text-xs font-mono-num bg-slate-100 dark:bg-slate-800 p-3 rounded-lg text-slate-700 dark:text-slate-300 break-words" dir="ltr">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-sm font-medium bg-sky-700 hover:bg-sky-800 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              إعادة تحميل البرنامج
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

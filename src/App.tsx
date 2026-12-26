import type { User } from '@supabase/supabase-js';
import {
  BookOpen,
  FolderOpen,
  Home,
  KeyRound,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MigrationModal } from './components/MigrationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { TadhakkurManager } from './components/TadhakkurManager';
import { GrammarPage } from './pages/GrammarPage';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { MyWordsPage } from './pages/MyWordsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TopicsPage } from './pages/TopicsPage';
import { clearVocabRepositoryCaches, ensureUserBootstrap, getDefaultSettings } from './services/vocabRepository';
import { AUTHORIZED_EMAIL, formatDbErrorForUser, supabase } from './supabase/client';
import type { AppSettings } from './types/vocab';

type SectionKey = 'home' | 'topics' | 'my_words' | 'grammar' | 'settings';

const INITIAL_VISITED_TABS: Record<SectionKey, boolean> = {
  home: true,
  topics: false,
  my_words: false,
  grammar: false,
  settings: false,
};

function mapSupabaseOtpError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const lower = msg.toLowerCase();
  if (lower.includes('signups not allowed') || lower.includes('user not found')) {
    return 'تسجيل المستخدمين الجدد مغلق؛ هذا البريد الإلكتروني غير مسجل كحساب مصرح له في Supabase.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('for security purposes')) {
    return 'تم إرسال عدة طلبات متتالية. يرجى الانتظار قليلًا ثم المحاولة مجددًا.';
  }
  if (lower.includes('token has expired') || lower.includes('otp_expired')) {
    return 'انتهت صلاحية رمز التحقق. يرجى طلب رمز جديد.';
  }
  if (lower.includes('invalid') && (lower.includes('otp') || lower.includes('token'))) {
    return 'رمز التحقق غير صحيح. تأكد من كتابة الرمز المرسل إلى بريدك بدقة.';
  }
  if (
    lower.includes('error sending magic link email') ||
    lower.includes('error sending confirmation email') ||
    lower.includes('smtp') ||
    lower.includes('mailer')
  ) {
    return 'فشل خادم البريد (Custom SMTP) أو قالب رسالة Magic Link في Supabase عند إرسال الرمز. راجع إعدادات SMTP وصحة {{ .Token }} في قالب Magic Link داخل لوحة Supabase.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'تعذر الاتصال بخادم المصادقة. تحقق من اتصال الإنترنت وأعد المحاولة.';
  }
  return formatDbErrorForUser(err, 'تعذر إتمام المصادقة. يرجى المحاولة مرة أخرى.');
}

function MainApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);

  const [otpEmail, setOtpEmail] = useState('');
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldownSec, setResendCooldownSec] = useState(0);

  const [settings, setSettings] = useState<AppSettings>(() => getDefaultSettings(''));
  const [bootstrapping, setBootstrapping] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<SectionKey>(() => {
    if (typeof window !== 'undefined') {
      const saved = (localStorage.getItem('smart_vocab_active_tab') ||
        sessionStorage.getItem('smart_vocab_active_tab')) as SectionKey | null;
      if (saved && ['home', 'topics', 'my_words', 'grammar', 'settings'].includes(saved)) {
        return saved;
      }
    }
    return 'home';
  });
  const [visitedTabs, setVisitedTabs] = useState<Record<SectionKey, boolean>>(() => {
    if (typeof window !== 'undefined') {
      const saved = (localStorage.getItem('smart_vocab_active_tab') ||
        sessionStorage.getItem('smart_vocab_active_tab')) as SectionKey | null;
      if (saved && ['home', 'topics', 'my_words', 'grammar', 'settings'].includes(saved)) {
        return { ...INITIAL_VISITED_TABS, [saved]: true };
      }
    }
    return INITIAL_VISITED_TABS;
  });
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const bootstrappedUserIdRef = useRef<string | null>(null);
  const [pendingGrammarLessonId, setPendingGrammarLessonId] = useState<string | null>(null);
  const [migrationOpen, setMigrationOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('smart_vocab_active_tab', activeTab);
        sessionStorage.setItem('smart_vocab_active_tab', activeTab);
      } catch {
        // Ignore storage quota/privacy restrictions
      }
    }
  }, [activeTab]);

  const [homeRefreshSeq, setHomeRefreshSeq] = useState(0);
  const [myWordsVersions, setMyWordsVersions] = useState({ words: 0, reviews: 0 });
  const [topicsVersions, setTopicsVersions] = useState({ words: 0, reviews: 0 });
  const [grammarVocabRefreshSeq, setGrammarVocabRefreshSeq] = useState(0);

  const handleDataMutated = (source: SectionKey, kind: 'scope' | 'words' | 'reviews') => {
    if (source !== 'home') {
      setHomeRefreshSeq((n) => n + 1);
    }
    if (kind === 'words') {
      if (source !== 'my_words') {
        setMyWordsVersions((prev) => ({ ...prev, words: prev.words + 1 }));
      }
      if (source !== 'topics') {
        setTopicsVersions((prev) => ({ ...prev, words: prev.words + 1 }));
      }
      setGrammarVocabRefreshSeq((n) => n + 1);
    } else if (kind === 'reviews') {
      if (source !== 'my_words') {
        setMyWordsVersions((prev) => ({ ...prev, reviews: prev.reviews + 1 }));
      }
      if (source !== 'topics') {
        setTopicsVersions((prev) => ({ ...prev, reviews: prev.reviews + 1 }));
      }
    }
  };

  useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldownSec]);

  useEffect(() => {
    setVisitedTabs((prev) => (prev[activeTab] ? prev : { ...prev, [activeTab]: true }));
  }, [activeTab]);

  useEffect(() => {
    setVisitedTabs({ ...INITIAL_VISITED_TABS, [activeTabRef.current]: true });
    setHomeRefreshSeq(0);
    setMyWordsVersions({ words: 0, reviews: 0 });
    setTopicsVersions({ words: 0, reviews: 0 });
    setGrammarVocabRefreshSeq(0);
    if (!user?.id) {
      bootstrappedUserIdRef.current = null;
    }
  }, [user?.id]);

  const handleOpenGrammarLesson = (lessonId: string) => {
    setPendingGrammarLessonId(lessonId);
    setActiveTab('grammar');
  };

  useEffect(() => {
    let active = true;
    const applyUser = (nextUser: User | null) => {
      setUser((prev) => {
        if (
          prev &&
          nextUser &&
          prev.id === nextUser.id &&
          prev.email === nextUser.email &&
          prev.email_confirmed_at === nextUser.email_confirmed_at
        ) {
          return prev;
        }
        return nextUser;
      });
    };

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      applyUser(data.session?.user ?? null);
      setAuthReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      applyUser(session?.user ?? null);
      setAuthReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const isAuthorized =
    Boolean(user) &&
    Boolean(user?.email_confirmed_at) &&
    user?.email?.trim().toLowerCase() === AUTHORIZED_EMAIL;

  const loadBootstrap = (uid: string) => {
    bootstrappedUserIdRef.current = uid;
    setBootstrapping(true);
    setBootstrapError(null);
    void ensureUserBootstrap(uid)
      .then(({ settings: loadedSettings }) => {
        setSettings(loadedSettings);
      })
      .catch((err) => {
        bootstrappedUserIdRef.current = null;
        setBootstrapError(formatDbErrorForUser(err));
      })
      .finally(() => setBootstrapping(false));
  };

  useEffect(() => {
    if (!authReady || !user?.id || !isAuthorized) return;
    if (bootstrappedUserIdRef.current === user.id) return;
    loadBootstrap(user.id);
  }, [authReady, user?.id, isAuthorized]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleSendOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = otpEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError('يرجى إدخال البريد الإلكتروني المصرح له.');
      return;
    }
    if (cleanEmail !== AUTHORIZED_EMAIL) {
      setAuthError('هذا البريد الإلكتروني غير مصرح له بالوصول إلى البرنامج.');
      return;
    }

    setAuthBusy(true);
    setAuthError(null);
    setAuthSuccessMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          shouldCreateUser: false,
        },
      });
      if (error) {
        throw error;
      }
      setOtpStep('code');
      setOtpCode('');
      setResendCooldownSec(60);
      setAuthSuccessMsg('تم إرسال رمز التحقق إلى بريدك الإلكتروني. أدخل الرمز أدناه للدخول.');
    } catch (err) {
      setAuthError(mapSupabaseOtpError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = otpEmail.trim().toLowerCase();
    const cleanToken = otpCode.trim().replace(/\s+/g, '');
    if (!cleanEmail || cleanToken.length < 4) {
      setAuthError('يرجى إدخال رمز التحقق المرسل إلى بريدك.');
      return;
    }

    setAuthBusy(true);
    setAuthError(null);
    setAuthSuccessMsg(null);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      });
      if (error) {
        throw error;
      }
      setOtpStep('email');
      setOtpCode('');
    } catch (err) {
      setAuthError(mapSupabaseOtpError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    clearVocabRepositoryCaches();
    bootstrappedUserIdRef.current = null;
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('smart_vocab_active_tab');
        localStorage.removeItem('smart_vocab_active_folder_id');
        localStorage.removeItem('smart_vocab_active_topic_id');
        localStorage.removeItem('smart_vocab_excel_modal_target');
        sessionStorage.removeItem('smart_vocab_active_tab');
        sessionStorage.removeItem('smart_vocab_active_folder_id');
        sessionStorage.removeItem('smart_vocab_active_topic_id');
      } catch {
        // Ignore storage errors
      }
    }
    setActiveTab('home');
    setVisitedTabs(INITIAL_VISITED_TABS);
    setOtpStep('email');
    setOtpCode('');
    setAuthError(null);
    setAuthSuccessMsg(null);
  };

  const handleMigrationCompleted = () => {
    if (!user) return;
    clearVocabRepositoryCaches(user.id);
    loadBootstrap(user.id);
    setHomeRefreshSeq((n) => n + 1);
    setMyWordsVersions((prev) => ({ words: prev.words + 1, reviews: prev.reviews + 1 }));
    setTopicsVersions((prev) => ({ words: prev.words + 1, reviews: prev.reviews + 1 }));
    setGrammarVocabRefreshSeq((n) => n + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tadhakkur:pool-dirty'));
    }
  };

  const handleStudyProgressReset = () => {
    if (!user) return;
    clearVocabRepositoryCaches(user.id);
    setHomeRefreshSeq((n) => n + 1);
    setMyWordsVersions((prev) => ({ words: prev.words + 1, reviews: prev.reviews + 1 }));
    setTopicsVersions((prev) => ({ words: prev.words + 1, reviews: prev.reviews + 1 }));
    setGrammarVocabRefreshSeq((n) => n + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('tadhakkur:pool-dirty'));
    }
  };

  if (!authReady) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-[#F4F6F9] dark:bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-[#2563EB] dark:text-blue-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#F4F6F9] dark:bg-slate-950 text-[#111827] dark:text-slate-100 flex items-center justify-center p-6"
      >
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#111827] dark:text-slate-100">
              المفردات الذكية
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
              برنامجك الشخصي لتعلم وحفظ ومراجعة المفردات الألمانية. أدخل بريدك الإلكتروني المصرح له لاستلام رمز التحقق (Email OTP).
            </p>
          </div>

          {authError ? (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {authError}
            </div>
          ) : null}

          {authSuccessMsg ? (
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300">
              {authSuccessMsg}
            </div>
          ) : null}

          {otpStep === 'email' ? (
            <form onSubmit={(e) => void handleSendOtp(e)} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="otp-email-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="otp-email-input"
                    type="email"
                    dir="ltr"
                    required
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    className="w-full ps-10 pe-3.5 py-2.5 text-sm font-latin bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-[#111827] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                <span>إرسال رمز التحقق</span>
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleVerifyOtp(e)} className="space-y-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2">
                <span className="font-latin truncate" dir="ltr">
                  {otpEmail.trim().toLowerCase()}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('email');
                    setOtpCode('');
                    setAuthError(null);
                    setAuthSuccessMsg(null);
                  }}
                  className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline shrink-0"
                >
                  تغيير
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="otp-code-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  رمز التحقق
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="otp-code-input"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full ps-10 pe-3.5 py-2.5 text-base tracking-[0.25em] text-center font-mono-num bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-700 rounded-lg text-[#111827] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
              >
                {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>تأكيد الرمز والدخول</span>
              </button>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  disabled={authBusy || resendCooldownSec > 0}
                  onClick={() => void handleSendOtp()}
                  className="text-xs font-semibold text-[#64748B] dark:text-slate-400 hover:text-[#2563EB] dark:hover:text-blue-400 disabled:opacity-50"
                >
                  {resendCooldownSec > 0
                    ? `إعادة إرسال الرمز بعد ${resendCooldownSec} ثانية`
                    : 'إعادة إرسال رمز التحقق'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#F4F6F9] dark:bg-slate-950 text-[#111827] dark:text-slate-100 flex items-center justify-center p-6"
      >
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#E11D48] dark:text-rose-400">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="text-lg font-bold">الحساب غير مصرح له</h1>
          </div>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            هذا البرنامج مخصص للاستخدام الشخصي فقط. الحساب المسجل حاليًا (
            <span className="font-latin" dir="ltr">
              {user.email}
            </span>
            ) لا يملك صلاحية الوصول إلى البيانات.
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full px-4 py-2.5 text-sm font-semibold bg-[#111827] hover:bg-slate-800 text-white rounded-lg transition-colors"
          >
            تسجيل الخروج والدخول بحساب آخر
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ key: SectionKey; label: string; icon: typeof Home }> = [
    { key: 'home', label: 'الرئيسية', icon: Home },
    { key: 'topics', label: 'الموضوعات', icon: Layers },
    { key: 'my_words', label: 'كلماتي', icon: FolderOpen },
    { key: 'grammar', label: 'القواعد', icon: BookOpen },
    { key: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F4F6F9] dark:bg-slate-950 text-[#111827] dark:text-slate-100 md:pb-10"
    >
      {/* Top Bar Contract: 3 zones (wordmark, nav links, 1 primary action) */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 safe-top">
        <div
          className={`${
            activeTab === 'grammar' ? 'max-w-[1400px]' : 'max-w-6xl'
          } mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-lg font-bold tracking-tight text-[#111827] dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            المفردات الذكية
          </button>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`py-1.5 text-[13.5px] transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#2563EB] dark:text-blue-400 border-[#2563EB] dark:border-blue-400 font-bold'
                      : 'text-[#64748B] dark:text-slate-300 border-transparent font-medium hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-200 bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:text-[#111827] dark:hover:text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`${
          activeTab === 'grammar' ? 'max-w-[1400px]' : 'max-w-6xl'
        } mx-auto px-4 sm:px-8 pt-5 sm:py-7 safe-main-bottom`}
      >
        {bootstrapping ? (
          <div className="py-16 flex flex-col items-center gap-3 text-[#64748B] dark:text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-[#2563EB] dark:text-blue-400" />
            <span className="text-sm">جارٍ تحميل إعداداتك من قاعدة البيانات...</span>
          </div>
        ) : bootstrapError ? (
          <div className="p-5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-800 dark:text-rose-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span>{bootstrapError}</span>
            <button
              type="button"
              onClick={() => loadBootstrap(user.id)}
              className="px-4 py-2 text-xs font-semibold bg-rose-700 hover:bg-rose-800 text-white rounded-lg transition-colors self-start sm:self-auto"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : (
          <>
            {visitedTabs.home ? (
              <div key={`home_${user.id}`} className={activeTab === 'home' ? '' : 'hidden'}>
                <HomeDashboardPage
                  userId={user.id}
                  settings={settings}
                  isActive={activeTab === 'home'}
                  refreshVersion={homeRefreshSeq}
                  onDataMutated={(kind) => handleDataMutated('home', kind)}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onOpenMigration={() => setMigrationOpen(true)}
                />
              </div>
            ) : null}
            {visitedTabs.topics ? (
              <div key={`topics_${user.id}`} className={activeTab === 'topics' ? '' : 'hidden'}>
                <TopicsPage
                  userId={user.id}
                  settings={settings}
                  isActive={activeTab === 'topics'}
                  wordsVersion={topicsVersions.words}
                  reviewsVersion={topicsVersions.reviews}
                  onDataMutated={(kind) => handleDataMutated('topics', kind)}
                  onOpenGrammarLesson={handleOpenGrammarLesson}
                />
              </div>
            ) : null}
            {visitedTabs.my_words ? (
              <div key={`my_words_${user.id}`} className={activeTab === 'my_words' ? '' : 'hidden'}>
                <MyWordsPage
                  userId={user.id}
                  settings={settings}
                  isActive={activeTab === 'my_words'}
                  wordsVersion={myWordsVersions.words}
                  reviewsVersion={myWordsVersions.reviews}
                  onDataMutated={(kind) => handleDataMutated('my_words', kind)}
                  onOpenGrammarLesson={handleOpenGrammarLesson}
                />
              </div>
            ) : null}
            {visitedTabs.grammar ? (
              <div key={`grammar_${user.id}`} className={activeTab === 'grammar' ? '' : 'hidden'}>
                <GrammarPage
                  userId={user.id}
                  settings={settings}
                  isActive={activeTab === 'grammar'}
                  vocabRefreshVersion={grammarVocabRefreshSeq}
                  initialLessonId={pendingGrammarLessonId}
                  onClearInitialLesson={() => setPendingGrammarLessonId(null)}
                />
              </div>
            ) : null}
            {visitedTabs.settings ? (
              <div key={`settings_${user.id}`} className={activeTab === 'settings' ? '' : 'hidden'}>
                <SettingsPage
                  settings={settings}
                  onSettingsUpdated={(next) => setSettings(next)}
                  onOpenMigration={() => setMigrationOpen(true)}
                  onStudyProgressReset={handleStudyProgressReset}
                />
              </div>
            ) : null}
          </>
        )}
      </main>

      {/* Mobile Bottom Navigation (compact single-row <= 15% viewport height) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-slate-900 border-t border-[#E2E8F0] dark:border-slate-800 px-1.5 pt-1.5 safe-bottom-nav grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[11px] font-medium transition-colors ${
                isActive
                  ? 'text-[#2563EB] dark:text-blue-400 bg-[#EFF6FF] dark:bg-blue-950/40 font-semibold'
                  : 'text-[#64748B] dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5 shrink-0" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {!bootstrapping && !bootstrapError ? (
        <TadhakkurManager
          userId={user.id}
          settings={settings}
          onOpenGrammarLesson={handleOpenGrammarLesson}
        />
      ) : null}

      <MigrationModal
        open={migrationOpen}
        supabaseUid={user.id}
        onClose={() => setMigrationOpen(false)}
        onMigrationCompleted={handleMigrationCompleted}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
      <OfflineIndicator />
    </ErrorBoundary>
  );
}

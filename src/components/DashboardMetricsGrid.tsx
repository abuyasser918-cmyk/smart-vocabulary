interface DashboardMetrics {
  totalWords: number;
  learnedWords: number;
  strongWords: number;
  weakWords: number;
  unlearnedWords: number;
  learningWords: number;
  dueWords: number;
}

interface DashboardMetricsGridProps {
  metrics: DashboardMetrics;
  loading?: boolean;
  subtitle?: string;
}

export function DashboardMetricsGrid({ metrics, loading = false, subtitle }: DashboardMetricsGridProps) {
  const masteryPercentage =
    metrics.totalWords > 0
      ? Math.round((metrics.strongWords / metrics.totalWords) * 100)
      : 0;

  const cards = [
    { label: 'إجمالي الكلمات', value: metrics.totalWords, tone: 'text-[#111827] dark:text-slate-100' },
    { label: 'الكلمات المتعلمة', value: metrics.learnedWords, tone: 'text-[#2563EB] dark:text-blue-400' },
    { label: 'الكلمات القوية', value: metrics.strongWords, tone: 'text-[#059669] dark:text-emerald-400' },
    { label: 'الكلمات الضعيفة', value: metrics.weakWords, tone: 'text-[#E11D48] dark:text-rose-400' },
    { label: 'غير المتعلمة', value: metrics.unlearnedWords, tone: 'text-[#64748B] dark:text-slate-400' },
    { label: 'قيد التعلم', value: metrics.learningWords, tone: 'text-[#D97706] dark:text-amber-400' },
    { label: 'مستحقة للمراجعة', value: metrics.dueWords, tone: 'text-[#0284C7] dark:text-sky-400' },
  ];

  return (
    <section className="space-y-2.5">
      {subtitle ? (
        <p className="text-xs text-[#64748B] dark:text-slate-400">{subtitle}</p>
      ) : null}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-2.5">
        {cards.map((item) => (
          <div
            key={item.label}
            className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-lg px-3 py-2.5 flex flex-col justify-between gap-1"
          >
            <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
              {item.label}
            </span>
            {loading ? (
              <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            ) : (
              <span className={`text-lg sm:text-xl font-bold font-mono-num leading-tight ${item.tone}`}>
                {item.value}
              </span>
            )}
          </div>
        ))}

        {/* Mastery Percentage Card */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-lg px-3 py-2.5 flex flex-col justify-between gap-1">
          <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
            نسبة الإتقان
          </span>
          {loading ? (
            <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          ) : (
            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="text-lg sm:text-xl font-bold font-mono-num leading-tight text-[#059669] dark:text-emerald-400">
                  {masteryPercentage}%
                </span>
                <span className="text-[10px] font-mono-num text-[#64748B] dark:text-slate-400">
                  {metrics.strongWords}/{metrics.totalWords}
                </span>
              </div>
              <div className="w-full h-1 bg-[#F1F5F9] dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#059669] dark:bg-emerald-500 transition-all duration-200"
                  style={{ width: `${masteryPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

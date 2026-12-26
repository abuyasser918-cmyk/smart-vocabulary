export type NormalizedArticle = 'der' | 'die' | 'das' | 'plural' | 'none';

export function normalizeArticle(article?: string | null): NormalizedArticle {
  if (!article) return 'none';
  const clean = article.trim().toLowerCase();
  if (clean === 'der') return 'der';
  if (clean === 'das') return 'das';
  if (clean.includes('pl') || clean.includes('جمع')) return 'plural';
  if (clean === 'die') return 'die';
  return 'none';
}

export interface ArticleThemeConfig {
  normalized: NormalizedArticle;
  genderLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  borderClass: string;
  softBgClass: string;
  dotColorClass: string;
}

export function getArticleTheme(article?: string | null): ArticleThemeConfig {
  const normalized = normalizeArticle(article);
  switch (normalized) {
    case 'der':
      return {
        normalized: 'der',
        genderLabel: 'مذكر',
        badgeBg: 'bg-[#E0F2FE] dark:bg-sky-950/60',
        badgeText: 'text-[#0284C7] dark:text-sky-300',
        badgeBorder: 'border-[#BAE6FD] dark:border-sky-800',
        borderClass: 'border-[#0284C7] dark:border-sky-700',
        softBgClass: 'bg-[#E0F2FE]/45 dark:bg-sky-950/25',
        dotColorClass: 'bg-[#0284C7]',
      };
    case 'die':
      return {
        normalized: 'die',
        genderLabel: 'مؤنث',
        badgeBg: 'bg-[#FFE4E6] dark:bg-rose-950/60',
        badgeText: 'text-[#E11D48] dark:text-rose-300',
        badgeBorder: 'border-[#FECDD3] dark:border-rose-800',
        borderClass: 'border-[#E11D48] dark:border-rose-700',
        softBgClass: 'bg-[#FFE4E6]/45 dark:bg-rose-950/25',
        dotColorClass: 'bg-[#E11D48]',
      };
    case 'das':
      return {
        normalized: 'das',
        genderLabel: 'محايد',
        badgeBg: 'bg-[#D1FAE5] dark:bg-emerald-950/60',
        badgeText: 'text-[#059669] dark:text-emerald-300',
        badgeBorder: 'border-[#A7F3D0] dark:border-emerald-800',
        borderClass: 'border-[#059669] dark:border-emerald-700',
        softBgClass: 'bg-[#D1FAE5]/45 dark:bg-emerald-950/25',
        dotColorClass: 'bg-[#059669]',
      };
    case 'plural':
      return {
        normalized: 'plural',
        genderLabel: 'جمع',
        badgeBg: 'bg-[#FEF3C7] dark:bg-amber-950/60',
        badgeText: 'text-[#D97706] dark:text-amber-300',
        badgeBorder: 'border-[#FDE68A] dark:border-amber-800',
        borderClass: 'border-[#D97706] dark:border-amber-700',
        softBgClass: 'bg-[#FEF3C7]/45 dark:bg-amber-950/25',
        dotColorClass: 'bg-[#D97706]',
      };
    default:
      return {
        normalized: 'none',
        genderLabel: '',
        badgeBg: 'bg-slate-100 dark:bg-slate-800',
        badgeText: 'text-[#64748B] dark:text-slate-400',
        badgeBorder: 'border-[#E2E8F0] dark:border-slate-700',
        borderClass: 'border-slate-300 dark:border-slate-700',
        softBgClass: '',
        dotColorClass: 'bg-slate-400',
      };
  }
}

export function getArticleGenderLabel(article?: string | null): string {
  return getArticleTheme(article).genderLabel;
}

interface ArticleBadgeProps {
  article?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showGenderLabel?: boolean;
  className?: string;
}

export function ArticleBadge({
  article,
  size = 'sm',
  showGenderLabel = false,
  className = '',
}: ArticleBadgeProps) {
  const clean = article?.trim();
  if (!clean) return null;

  const theme = getArticleTheme(clean);

  const sizeClasses = {
    xs: 'text-[11px] px-2 py-0.5 rounded font-semibold',
    sm: 'text-xs px-2 py-0.5 rounded-md font-bold',
    md: 'text-sm px-2.5 py-1 rounded-md font-bold',
    lg: 'text-base px-3 py-1 rounded-lg font-bold',
  }[size];

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-1.5 font-latin border transition-colors shrink-0 ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder} ${sizeClasses} ${className}`}
      title={theme.genderLabel ? `${clean} (${theme.genderLabel})` : clean}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${theme.dotColorClass} shrink-0`} aria-hidden="true" />
      <span>{clean}</span>
      {showGenderLabel && theme.genderLabel ? (
        <span
          dir="rtl"
          className="text-[11px] font-sans font-semibold opacity-90 border-r border-current/20 pr-1.5 mr-0.5"
        >
          {theme.genderLabel}
        </span>
      ) : null}
    </span>
  );
}

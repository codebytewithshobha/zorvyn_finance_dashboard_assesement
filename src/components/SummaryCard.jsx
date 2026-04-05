import { formatCurrency, formatTrendPercent } from '../utils/helpers'

const rings = {
  violet: 'from-violet-500 via-indigo-500 to-sky-500 shadow-[0_0_0_1px_rgba(99,102,241,0.15)]',
  emerald: 'from-emerald-500 via-teal-500 to-cyan-500 shadow-[0_0_0_1px_rgba(16,185,129,0.15)]',
  rose: 'from-rose-500 via-orange-500 to-amber-500 shadow-[0_0_0_1px_rgba(244,63,94,0.15)]',
}

const iconWrap = {
  violet: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  rose: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
}

/**
 * KPI tile with gradient frame, icon, and trend coloring.
 */
export default function SummaryCard({
  title,
  value,
  trendPercent,
  trendLabel = 'vs last month',
  loading = false,
  valueClassName = '',
  invertTrend = false,
  variant = 'violet',
  icon,
}) {
  const ring = rings[variant] ?? rings.violet
  const iconBox = iconWrap[variant] ?? iconWrap.violet

  if (loading) {
    return (
      <div className={`rounded-2xl bg-gradient-to-br p-[1px] ${ring}`}>
        <div className="rounded-2xl bg-white/95 p-5 backdrop-blur-sm dark:bg-slate-900/95">
          <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
          <div className="mt-4 h-9 w-40 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
          <div className="mt-3 h-3 w-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    )
  }

  const up = trendPercent > 0
  const down = trendPercent < 0
  const good = invertTrend ? down : up
  const bad = invertTrend ? up : down
  const trendColor =
    good ? 'text-emerald-600 dark:text-emerald-400' : bad ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'

  return (
    <div
      className={`group relative rounded-2xl bg-gradient-to-br p-[1px] transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/10 dark:hover:shadow-indigo-900/20 ${ring}`}
    >
      <div className="relative overflow-hidden rounded-[15px] bg-white/90 p-5 shadow-inner shadow-white/40 backdrop-blur-md dark:bg-slate-950/80 dark:shadow-inner dark:shadow-slate-900/40">
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[15px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden
        >
          <div className="absolute inset-0 -translate-x-full skew-x-[-12deg] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full dark:via-white/[0.07]" />
        </div>

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums tracking-tight sm:text-3xl ${valueClassName || 'text-slate-900 dark:text-white'}`}
            >
              {typeof value === 'number' ? formatCurrency(value) : value}
            </p>
            <p className={`mt-2 text-sm font-semibold tabular-nums ${trendColor}`}>
              {formatTrendPercent(trendPercent)}{' '}
              <span className="font-normal text-slate-500 dark:text-slate-400">{trendLabel}</span>
            </p>
          </div>
          {icon && (
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 ${iconBox}`}
            >
              <span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">{icon}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

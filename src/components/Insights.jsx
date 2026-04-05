import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import {
  formatCurrency,
  formatTrendPercent,
  highestExpenseCategory,
  monthlyExpenseComparison,
} from '../utils/helpers'

/**
 * Derived metrics: top spend category, MoM expense delta, short narrative.
 */
export default function Insights() {
  const { transactions } = useApp()

  const top = useMemo(() => highestExpenseCategory(transactions), [transactions])
  const mom = useMemo(() => monthlyExpenseComparison(transactions), [transactions])

  const narrative = useMemo(() => {
    if (!transactions.length) {
      return 'Add transactions to unlock personalized insights.'
    }
    const parts = []
    if (top) {
      parts.push(
        `${top.name} leads spending at ${formatCurrency(top.value)} total in your dataset.`,
      )
    }
    if (mom.changePct > 5) {
      parts.push('Expenses are trending up versus last month — worth a quick budget review.')
    } else if (mom.changePct < -5) {
      parts.push('Nice — expenses cooled compared to last month.')
    } else {
      parts.push('Spending is fairly steady month over month.')
    }
    return parts.join(' ')
  }, [transactions.length, top, mom.changePct])

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/50 bg-gradient-to-br from-indigo-500/10 via-white/80 to-violet-500/5 p-6 shadow-lg shadow-indigo-500/10 backdrop-blur-xl dark:border-indigo-500/20 dark:from-indigo-950/50 dark:via-slate-900/80 dark:to-violet-950/30 dark:shadow-black/40">
      <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl dark:bg-violet-600/15" />
      <div className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-600/10" />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Signals</h2>
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 ring-1 ring-indigo-200/60 dark:bg-slate-800/80 dark:text-indigo-300 dark:ring-indigo-500/30">
            Auto
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">{narrative}</p>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="group rounded-xl border border-white/60 bg-white/70 p-5 shadow-md shadow-slate-900/5 transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200/80 hover:shadow-lg dark:border-slate-700/80 dark:bg-slate-950/50 dark:shadow-black/30 dark:hover:border-indigo-500/40">
            <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
              Top spend category
            </dt>
            <dd className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {top ? top.name : '—'}
            </dd>
            <dd className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">
              {top ? formatCurrency(top.value) : 'No expenses yet'}
            </dd>
          </div>

          <div className="group rounded-xl border border-white/60 bg-white/70 p-5 shadow-md shadow-slate-900/5 transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200/80 hover:shadow-lg dark:border-slate-700/80 dark:bg-slate-950/50 dark:shadow-black/30 dark:hover:border-indigo-500/40">
            <dt className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.8)]" />
              Monthly expense pulse
            </dt>
            <dd className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
                {formatCurrency(mom.current)}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">this month</span>
            </dd>
            <dd className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              vs {formatCurrency(mom.previous)} last month ·{' '}
              <span
                className={
                  mom.changePct > 0
                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                    : mom.changePct < 0
                      ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                      : 'font-semibold'
                }
              >
                {formatTrendPercent(mom.changePct)}
              </span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

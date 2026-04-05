import BalanceLineChart from '../components/charts/BalanceLineChart'
import CategoryPieChart from '../components/charts/CategoryPieChart'
import Filters from '../components/Filters'
import {
  IconChartLine,
  IconDownload,
  IconExpense,
  IconIncome,
  IconMoon,
  IconPie,
  IconSun,
  IconWallet,
} from '../components/icons'
import Insights from '../components/Insights'
import RoleSwitcher from '../components/RoleSwitcher'
import SummaryCard from '../components/SummaryCard'
import TransactionTable from '../components/TransactionTable'
import { useApp } from '../context/AppContext'
import {
  downloadJson,
  monthTypeTotal,
  totalBalance,
  yearMonthOffset,
} from '../utils/helpers'

function SectionLabel({ children, className = '' }) {
  return (
    <p
      className={`mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 ${className}`}
    >
      <span className="h-px w-6 bg-gradient-to-r from-indigo-500 to-transparent dark:from-indigo-400" />
      {children}
    </p>
  )
}

function ChartCard({ icon, title, subtitle, children, delayClass = '' }) {
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all duration-300 hover:border-indigo-200/80 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-black/40 dark:hover:border-indigo-500/30 ${delayClass}`}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/15 to-transparent blur-2xl transition-opacity group-hover:opacity-100 dark:from-indigo-500/25" />
      <div className="relative flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">{icon}</span>
            </span>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
          </div>
          <p className="mt-1 pl-11 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>
      <div className="relative mt-5">{children}</div>
    </div>
  )
}

export default function Dashboard() {
  const { transactions, toggleTheme, theme, summaryTrends } = useApp()

  const balance = totalBalance(transactions)
  const ym = yearMonthOffset(new Date(), 0)
  const incomeThisMonth = monthTypeTotal(transactions, ym, 'income')
  const expensesThisMonth = monthTypeTotal(transactions, ym, 'expense')

  const handleExport = () => {
    downloadJson(`finance-transactions-${new Date().toISOString().slice(0, 10)}.json`, transactions)
  }

  return (
    <div className="min-h-svh pb-12">
      <header className="sticky top-0 z-40 border-b border-white/40 bg-white/75 pt-[max(1.25rem,env(safe-area-inset-top,0px))] shadow-sm shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/75 dark:shadow-black/20">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 text-white shadow-lg shadow-indigo-500/35 ring-4 ring-white/50 dark:ring-slate-900/50">
                <IconWallet className="h-7 w-7 stroke-[1.5]" />
              </div>
              <div className="min-w-0 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    Live overview
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Local-first · {transactions.length} rows
                  </span>
                </div>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Finance Dashboard
                </h1>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Monitor balance, cash flow, and categories with a clear, interactive workspace — your data stays in
                  this browser.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <RoleSwitcher />
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/80 px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-indigo-200 hover:bg-white hover:text-indigo-700 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-indigo-500/40 dark:hover:bg-slate-800"
              >
                <IconDownload className="h-4 w-4 text-indigo-500" />
                Export
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/80 px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-amber-200 hover:bg-white active:scale-[0.98] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-amber-500/30 dark:hover:bg-slate-800"
                aria-label="Toggle dark mode"
              >
                {theme === 'dark' ? (
                  <>
                    <IconSun className="h-4 w-4 text-amber-500" />
                    Light
                  </>
                ) : (
                  <>
                    <IconMoon className="h-4 w-4 text-indigo-500" />
                    Dark
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-4 pt-10 sm:px-6 lg:px-8">
        <section className="animate-fade-up space-y-3" style={{ animationDelay: '40ms' }}>
          <SectionLabel>At a glance</SectionLabel>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryCard
              title="Total balance"
              value={balance}
              trendPercent={summaryTrends.balance}
              trendLabel="vs opening balance this month"
              variant="violet"
              icon={<IconWallet />}
            />
            <SummaryCard
              title="Income (this month)"
              value={incomeThisMonth}
              trendPercent={summaryTrends.income}
              variant="emerald"
              icon={<IconIncome />}
              valueClassName="text-emerald-700 dark:text-emerald-400"
            />
            <SummaryCard
              title="Expenses (this month)"
              value={expensesThisMonth}
              trendPercent={summaryTrends.expense}
              trendLabel="vs last month"
              invertTrend
              variant="rose"
              icon={<IconExpense />}
              valueClassName="text-rose-700 dark:text-rose-400"
            />
          </div>
        </section>

        <section className="animate-fade-up space-y-3" style={{ animationDelay: '90ms' }}>
          <SectionLabel>Analytics</SectionLabel>
          <div className="grid gap-5 lg:grid-cols-2">
            <ChartCard
              icon={<IconChartLine />}
              title="Balance over time"
              subtitle="Cumulative position from your full ledger"
            >
              <BalanceLineChart transactions={transactions} />
            </ChartCard>
            <ChartCard
              icon={<IconPie />}
              title="Spending by category"
              subtitle="Where expenses concentrate across all periods"
            >
              <CategoryPieChart transactions={transactions} />
            </ChartCard>
          </div>
        </section>

        <div className="animate-fade-up" style={{ animationDelay: '120ms' }}>
          <SectionLabel>Insights</SectionLabel>
          <div className="mt-3">
            <Insights />
          </div>
        </div>

        <div className="animate-fade-up space-y-3" style={{ animationDelay: '150ms' }}>
          <SectionLabel>Ledger</SectionLabel>
          <Filters />
          <TransactionTable />
        </div>
      </main>

      <footer className="mx-auto mt-12 max-w-6xl px-4 text-center text-xs text-slate-500 dark:text-slate-500 sm:px-6 lg:px-8">
        <p className="rounded-full border border-slate-200/80 bg-white/50 px-4 py-2 backdrop-blur dark:border-slate-800 dark:bg-slate-900/40">
          Demo data seeds on first visit. Clearing site data restores sample transactions.
        </p>
      </footer>
    </div>
  )
}

import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { IconSearch } from './icons'
import { uniqueCategories } from '../utils/helpers'

const fieldClass =
  'rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/25 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400'

export default function Filters() {
  const { transactions, filters, updateFilters, resetFilters } = useApp()

  const categories = useMemo(() => uniqueCategories(transactions), [transactions])

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-black/30">
      <div className="pointer-events-none absolute -left-20 top-0 h-32 w-32 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-500/10" />
      <div className="relative flex flex-col gap-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Filter ledger</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Narrow results — updates apply instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="self-start rounded-xl border border-slate-200/90 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:text-rose-700 active:scale-[0.98] dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:text-rose-300 sm:self-auto"
          >
            Reset all
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <label className="group relative flex flex-col gap-1.5 lg:col-span-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Search
            </span>
            <span className="relative">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500/80 transition group-focus-within:text-indigo-600 dark:text-indigo-400" />
              <input
                type="search"
                placeholder="Description or category…"
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value, page: 1 })}
                className={`${fieldClass} w-full pl-10`}
              />
            </span>
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Type
            </span>
            <select
              value={filters.type}
              onChange={(e) => updateFilters({ type: e.target.value, page: 1 })}
              className={`${fieldClass} w-full cursor-pointer`}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Category
            </span>
            <select
              value={filters.category}
              onChange={(e) => updateFilters({ category: e.target.value, page: 1 })}
              className={`${fieldClass} w-full cursor-pointer`}
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sort
            </span>
            <select
              value={filters.sortField}
              onChange={(e) => updateFilters({ sortField: e.target.value, page: 1 })}
              className={`${fieldClass} w-full cursor-pointer`}
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 lg:col-span-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Order
            </span>
            <select
              value={filters.sortDirection}
              onChange={(e) => updateFilters({ sortDirection: e.target.value, page: 1 })}
              className={`${fieldClass} w-full cursor-pointer`}
            >
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useMemo } from 'react'
import { useApp } from '../../context/AppContext'
import { expenseTotalsByCategory, formatCurrency } from '../../utils/helpers'

const COLORS = [
  '#6366f1',
  '#10b981',
  '#f97316',
  '#ec4899',
  '#06b6d4',
  '#eab308',
  '#8b5cf6',
  '#64748b',
]

/** Expense share by category + legend chips */
export default function CategoryPieChart({ transactions, loading = false }) {
  const { theme } = useApp()
  const isDark = theme === 'dark'

  const data = useMemo(() => expenseTotalsByCategory(transactions), [transactions])
  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data])

  if (loading) {
    return (
      <div className="h-[300px] w-full animate-pulse rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900" />
    )
  }

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200/80 bg-slate-50/50 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No expense categories</p>
        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-500">Expense rows will populate this breakdown.</p>
      </div>
    )
  }

  const tooltipBg = isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.98)'
  const tooltipBorder = isDark ? 'rgba(71, 85, 105, 0.6)' : 'rgb(226 232 240)'

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
      <div className="mx-auto h-[240px] w-full min-w-0 max-w-[280px] lg:mx-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={92}
              paddingAngle={3}
              strokeWidth={2}
              stroke={isDark ? 'rgb(15 23 42)' : '#fff'}
              animationBegin={0}
              animationDuration={800}
            >
              {data.map((entry, i) => (
                <Cell
                  key={`${entry.name}-${i}`}
                  fill={COLORS[i % COLORS.length]}
                  className="outline-none transition-opacity hover:opacity-90 focus:opacity-90"
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => {
                const pct = total > 0 ? ((value / total) * 100).toFixed(1) : '0'
                return [`${formatCurrency(value)} (${pct}%)`, name]
              }}
              contentStyle={{
                borderRadius: 14,
                border: `1px solid ${tooltipBorder}`,
                background: tooltipBg,
                boxShadow: isDark ? '0 12px 40px rgba(0,0,0,0.45)' : '0 12px 40px rgba(15,23,42,0.12)',
                padding: '10px 14px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex flex-1 flex-col gap-2">
        {data.map((d, i) => {
          const pct = total > 0 ? (d.value / total) * 100 : 0
          return (
            <li
              key={d.name}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/60 bg-white/60 px-3 py-2.5 text-sm shadow-sm dark:border-slate-700/60 dark:bg-slate-950/40"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white dark:ring-slate-900"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
                <span className="truncate font-semibold text-slate-800 dark:text-slate-100">{d.name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-xs font-bold text-slate-500 dark:text-slate-400">
                {pct.toFixed(0)}% · {formatCurrency(d.value)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

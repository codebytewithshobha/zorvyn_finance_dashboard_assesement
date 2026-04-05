import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../../context/AppContext'
import { buildBalanceSeries, formatCurrency, formatDisplayDate } from '../../utils/helpers'

/** Cumulative balance over time with gradient area + line */
export default function BalanceLineChart({ transactions, loading = false }) {
  const { theme } = useApp()
  const isDark = theme === 'dark'

  if (loading) {
    return (
      <div className="h-[300px] w-full animate-pulse rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-900" />
    )
  }

  const data = buildBalanceSeries(transactions)

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200/80 bg-slate-50/50 text-center dark:border-slate-700 dark:bg-slate-900/40">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No timeline data</p>
        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-500">Add dated transactions to see your balance curve.</p>
      </div>
    )
  }

  const line = '#6366f1'
  const grid = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.15)'
  const tick = isDark ? '#94a3b8' : '#64748b'
  const tooltipBg = isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.98)'
  const tooltipBorder = isDark ? 'rgba(71, 85, 105, 0.6)' : 'rgb(226 232 240)'

  return (
    <div className="h-[300px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={line} stopOpacity={isDark ? 0.35 : 0.28} />
              <stop offset="100%" stopColor={line} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={grid} strokeDasharray="4 6" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: tick }}
            tickFormatter={(v) => formatDisplayDate(v)}
            tickLine={false}
            axisLine={{ stroke: grid }}
            minTickGap={28}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tick }}
            tickFormatter={(v) =>
              new Intl.NumberFormat(undefined, {
                notation: 'compact',
                maximumFractionDigits: 1,
              }).format(v)
            }
            tickLine={false}
            axisLine={false}
            width={52}
          />
          <Tooltip
            cursor={{ stroke: line, strokeWidth: 1, strokeDasharray: '4 4' }}
            contentStyle={{
              borderRadius: 14,
              border: `1px solid ${tooltipBorder}`,
              background: tooltipBg,
              boxShadow: isDark ? '0 12px 40px rgba(0,0,0,0.45)' : '0 12px 40px rgba(15,23,42,0.12)',
              padding: '10px 14px',
            }}
            labelStyle={{ fontWeight: 700, marginBottom: 4 }}
            labelFormatter={(label) => formatDisplayDate(label)}
            formatter={(value) => [formatCurrency(value), 'Balance']}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="transparent"
            fill="url(#balanceFill)"
            isAnimationActive
            animationDuration={900}
          />
          <Line
            type="monotone"
            dataKey="balance"
            stroke={line}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: line }}
            animationDuration={900}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

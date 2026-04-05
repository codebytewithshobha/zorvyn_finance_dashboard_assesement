/** Storage keys — keep centralized to avoid typos */
export const STORAGE_KEYS = {
  transactions: 'fd_transactions',
  role: 'fd_role',
  theme: 'fd_theme',
}

export function formatCurrency(value, currency = 'USD') {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

/** e.g. +12.4% with sign */
export function formatTrendPercent(value) {
  if (value == null || Number.isNaN(value)) return '—'
  const rounded = Math.round(value * 10) / 10
  const sign = rounded > 0 ? '+' : ''
  return `${sign}${rounded}%`
}

export function formatDisplayDate(isoDate) {
  const d = new Date(`${isoDate}T12:00:00`)
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** Signed amount: positive income, negative expense */
export function signedAmount(t) {
  return t.type === 'income' ? t.amount : -t.amount
}

export function totalBalance(transactions) {
  return transactions.reduce((sum, t) => sum + signedAmount(t), 0)
}

export function sumByType(transactions, type) {
  return transactions.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0)
}

/** YYYY-MM-DD inclusive upper bound for "through end of month before current" etc. */
export function ymd(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function lastDayOfMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0)
}

/** Cumulative balance including all transactions on or before endDate */
export function balanceThrough(transactions, endDate) {
  return transactions
    .filter((t) => t.date <= endDate)
    .reduce((s, t) => s + signedAmount(t), 0)
}

/**
 * Trend for total balance: change from start of current month vs opening balance
 * (balance at end of previous month).
 */
export function balanceTrendPercent(transactions, now = new Date()) {
  const y = now.getFullYear()
  const m = now.getMonth()
  const prevEnd = ymd(lastDayOfMonth(y, m - 1))
  const opening = balanceThrough(transactions, prevEnd)
  const current = totalBalance(transactions)
  const base = Math.abs(opening) < 0.01 ? 1 : Math.abs(opening)
  return ((current - opening) / base) * 100
}

/** Compare calendar month totals for income or expense */
export function monthTypeTotal(transactions, yearMonth, type) {
  return transactions
    .filter((t) => t.date.startsWith(yearMonth) && t.type === type)
    .reduce((s, t) => s + t.amount, 0)
}

export function yearMonthOffset(now, deltaMonths) {
  const d = new Date(now.getFullYear(), now.getMonth() + deltaMonths, 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function typeTrendVsPrevMonth(transactions, type, now = new Date()) {
  const cur = yearMonthOffset(now, 0)
  const prev = yearMonthOffset(now, -1)
  const a = monthTypeTotal(transactions, cur, type)
  const b = monthTypeTotal(transactions, prev, type)
  if (b === 0) return a === 0 ? 0 : 100
  return ((a - b) / b) * 100
}

/** One point per day, cumulative balance */
export function buildBalanceSeries(transactions) {
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date))
  const daily = new Map()
  for (const t of sorted) {
    const delta = signedAmount(t)
    daily.set(t.date, (daily.get(t.date) || 0) + delta)
  }
  const dates = [...daily.keys()].sort()
  let run = 0
  return dates.map((date) => {
    run += daily.get(date)
    return { date, balance: run }
  })
}

/** Expense totals by category for pie chart */
export function expenseTotalsByCategory(transactions) {
  const map = new Map()
  for (const t of transactions) {
    if (t.type !== 'expense') continue
    map.set(t.category, (map.get(t.category) || 0) + t.amount)
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
}

export function uniqueCategories(transactions) {
  return [...new Set(transactions.map((t) => t.category))].sort()
}

export function applyTransactionFilters(transactions, filters) {
  const q = filters.search.trim().toLowerCase()
  let rows = transactions

  if (q) {
    rows = rows.filter(
      (t) =>
        t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q),
    )
  }
  if (filters.type !== 'all') {
    rows = rows.filter((t) => t.type === filters.type)
  }
  if (filters.category !== 'all') {
    rows = rows.filter((t) => t.category === filters.category)
  }

  const dir = filters.sortDirection === 'asc' ? 1 : -1
  const field = filters.sortField
  return [...rows].sort((a, b) => {
    if (field === 'amount') {
      return (a.amount - b.amount) * dir
    }
    return a.date.localeCompare(b.date) * dir
  })
}

export function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

/** Highest expense category by sum */
export function highestExpenseCategory(transactions) {
  const totals = expenseTotalsByCategory(transactions)
  if (!totals.length) return null
  return totals[0]
}

/** Current vs previous calendar month expense totals */
export function monthlyExpenseComparison(transactions, now = new Date()) {
  const curYm = yearMonthOffset(now, 0)
  const prevYm = yearMonthOffset(now, -1)
  const current = monthTypeTotal(transactions, curYm, 'expense')
  const previous = monthTypeTotal(transactions, prevYm, 'expense')
  let changePct = 0
  if (previous === 0) changePct = current === 0 ? 0 : 100
  else changePct = ((current - previous) / previous) * 100
  return { current, previous, changePct, curYm, prevYm }
}

/** Trigger browser download of JSON */
export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

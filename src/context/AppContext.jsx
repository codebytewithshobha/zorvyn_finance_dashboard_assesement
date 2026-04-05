import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { MOCK_TRANSACTIONS } from '../data/mockData'
import {
  STORAGE_KEYS,
  applyTransactionFilters,
  balanceTrendPercent,
  paginate,
  typeTrendVsPrevMonth,
} from '../utils/helpers'

const AppContext = createContext(null)

const defaultFilters = {
  search: '',
  type: 'all',
  category: 'all',
  sortField: 'date',
  sortDirection: 'desc',
  page: 1,
  pageSize: 8,
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function readInitialTransactions() {
  if (typeof window === 'undefined') return MOCK_TRANSACTIONS
  const saved = loadJson(STORAGE_KEYS.transactions, null)
  if (Array.isArray(saved) && saved.length > 0) return saved
  return MOCK_TRANSACTIONS
}

function readInitialRole() {
  if (typeof window === 'undefined') return 'viewer'
  const saved = loadJson(STORAGE_KEYS.role, 'viewer')
  return saved === 'admin' ? 'admin' : 'viewer'
}

function readInitialTheme() {
  if (typeof window === 'undefined') return 'light'
  const saved = loadJson(STORAGE_KEYS.theme, 'light')
  return saved === 'dark' ? 'dark' : 'light'
}

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

/**
 * Central store: transactions, table filters, role, theme.
 * Reads localStorage synchronously on first client render; writes on change.
 */
export function AppProvider({ children }) {
  const [transactions, setTransactions] = useState(readInitialTransactions)
  const [role, setRoleState] = useState(readInitialRole)
  const [theme, setThemeState] = useState(() => {
    const t = readInitialTheme()
    applyThemeClass(t)
    return t
  })
  const [filters, setFilters] = useState(defaultFilters)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.role, JSON.stringify(role))
  }, [role])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme))
    applyThemeClass(theme)
  }, [theme])

  const setRole = useCallback((next) => {
    setRoleState(next === 'admin' ? 'admin' : 'viewer')
  }, [])

  const setTheme = useCallback((next) => {
    setThemeState(next === 'dark' ? 'dark' : 'light')
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  const addTransaction = useCallback((row) => {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `tx-${Date.now()}`
    setTransactions((prev) => [{ ...row, id }, ...prev])
  }, [])

  const updateTransaction = useCallback((id, patch) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const updateFilters = useCallback((patch) => {
    setFilters((f) => ({ ...f, ...patch }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({ ...defaultFilters })
  }, [])

  const filteredSorted = useMemo(
    () => applyTransactionFilters(transactions, filters),
    [transactions, filters],
  )

  const pageCount = Math.max(1, Math.ceil(filteredSorted.length / filters.pageSize))
  const currentPage = Math.min(Math.max(1, filters.page), pageCount)

  const pagedTransactions = useMemo(
    () => paginate(filteredSorted, currentPage, filters.pageSize),
    [filteredSorted, currentPage, filters.pageSize],
  )

  const isAdmin = role === 'admin'

  const summaryTrends = useMemo(
    () => ({
      balance: balanceTrendPercent(transactions),
      income: typeTrendVsPrevMonth(transactions, 'income'),
      expense: typeTrendVsPrevMonth(transactions, 'expense'),
    }),
    [transactions],
  )

  const value = useMemo(
    () => ({
      transactions,
      filters,
      filteredSorted,
      pagedTransactions,
      pageCount,
      currentPage,
      role,
      isAdmin,
      theme,
      summaryTrends,
      setRole,
      setTheme,
      toggleTheme,
      updateFilters,
      resetFilters,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    }),
    [
      transactions,
      filters,
      filteredSorted,
      pagedTransactions,
      pageCount,
      currentPage,
      role,
      isAdmin,
      theme,
      summaryTrends,
      setRole,
      setTheme,
      toggleTheme,
      updateFilters,
      resetFilters,
      addTransaction,
      updateTransaction,
      deleteTransaction,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

/** Consumer hook for dashboard state — colocated with provider for discoverability. */
// eslint-disable-next-line react-refresh/only-export-components -- hook must live next to context
export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider')
  }
  return ctx
}

import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import {
  formatCurrency,
  formatDisplayDate,
  uniqueCategories,
} from '../utils/helpers'

function formFromInitial(initial) {
  return {
    date: initial?.date ?? new Date().toISOString().slice(0, 10),
    description: initial?.description ?? '',
    category: initial?.category ?? '',
    amount: initial?.amount != null ? String(initial.amount) : '',
    type: initial?.type ?? 'expense',
  }
}

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-100 dark:focus:border-indigo-400'

function TransactionModal({ open, title, initial, categories, onClose, onSave }) {
  const [form, setForm] = useState(() => formFromInitial(initial))

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const amount = Number.parseFloat(form.amount)
    if (!form.date || !form.description.trim() || !form.category.trim() || Number.isNaN(amount) || amount <= 0) {
      return
    }
    onSave({
      date: form.date,
      description: form.description.trim(),
      category: form.category.trim(),
      amount,
      type: form.type,
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="animate-modal-pop w-full max-w-md rounded-2xl border border-white/50 bg-white/95 p-6 shadow-2xl shadow-indigo-500/10 ring-1 ring-slate-900/5 dark:border-slate-700/80 dark:bg-slate-900/95 dark:ring-white/10">
        <div className="flex items-start justify-between gap-3">
          <h3 id="tx-modal-title" className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Amounts are positive; type controls income vs expense.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Date
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className={inputClass}
            />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Description
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={inputClass}
              placeholder="e.g. Grocery run"
            />
          </label>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Category
            <input
              type="text"
              required
              list="tx-categories"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={inputClass}
              placeholder="Pick or type"
            />
            <datalist id="tx-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Amount
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                className={inputClass}
              />
            </label>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Type
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>
          </div>
          <div className="mt-2 flex justify-end gap-2 border-t border-slate-200/80 pt-5 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200/90 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TransactionTable() {
  const {
    transactions,
    pagedTransactions,
    filteredSorted,
    pageCount,
    currentPage,
    updateFilters,
    isAdmin,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useApp()

  const categories = useMemo(() => uniqueCategories(transactions), [transactions])

  const [modal, setModal] = useState({ mode: null, record: null })
  const [addNonce, setAddNonce] = useState(0)

  const openAdd = () => {
    setAddNonce((n) => n + 1)
    setModal({ mode: 'add', record: null })
  }
  const openEdit = (row) => setModal({ mode: 'edit', record: row })
  const closeModal = () => setModal({ mode: null, record: null })

  const handleSave = (payload) => {
    if (modal.mode === 'add') {
      addTransaction(payload)
    } else if (modal.mode === 'edit' && modal.record) {
      updateTransaction(modal.record.id, payload)
    }
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(id)
    }
  }

  const empty = filteredSorted.length === 0

  const modalKey =
    modal.mode === 'edit' && modal.record
      ? `edit-${modal.record.id}`
      : modal.mode === 'add'
        ? `add-${addNonce}`
        : 'closed'

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/50 dark:shadow-black/30 sm:p-1">
      <div className="relative p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Transactions</h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">{filteredSorted.length}</span> matching rows
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 active:scale-[0.98]"
            >
              <span className="text-lg leading-none">+</span>
              New transaction
            </button>
          )}
        </div>

        {empty ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200/90 bg-gradient-to-br from-slate-50/90 to-white/50 px-6 py-14 text-center dark:border-slate-700 dark:from-slate-900/40 dark:to-slate-950/30">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-100">Nothing matches</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              Loosen filters or add a transaction — Viewer mode stays read-only.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-white/50 shadow-inner dark:border-slate-700/80 dark:bg-slate-950/40">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-gradient-to-r from-slate-50/95 to-indigo-50/40 dark:border-slate-700 dark:from-slate-900/90 dark:to-indigo-950/40">
                      {['Date', 'Description', 'Category', 'Amount', 'Type', ...(isAdmin ? ['Actions'] : [])].map(
                        (h) => (
                          <th
                            key={h}
                            className="whitespace-nowrap px-4 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 first:pl-5 last:pr-5 dark:text-slate-400"
                          >
                            {h}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {pagedTransactions.map((row, idx) => (
                      <tr
                        key={row.id}
                        className="group border-l-2 border-l-transparent bg-white/40 transition-all duration-200 hover:border-l-indigo-500 hover:bg-indigo-50/40 dark:bg-transparent dark:hover:bg-indigo-950/25"
                        style={{ animationDelay: `${idx * 25}ms` }}
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 pl-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                          {formatDisplayDate(row.date)}
                        </td>
                        <td className="max-w-[220px] truncate px-4 py-3.5 font-semibold text-slate-900 dark:text-slate-100">
                          {row.description}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="inline-flex rounded-lg bg-slate-100/90 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {row.category}
                          </span>
                        </td>
                        <td
                          className={`whitespace-nowrap px-4 py-3.5 text-sm font-bold tabular-nums ${
                            row.type === 'income'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {row.type === 'income' ? '+' : '−'}
                          {formatCurrency(row.amount)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
                              row.type === 'income'
                                ? 'bg-emerald-500/15 text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-300'
                                : 'bg-rose-500/15 text-rose-800 ring-1 ring-rose-500/20 dark:text-rose-300'
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="whitespace-nowrap px-4 py-3.5 pr-5 text-right">
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="mr-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(row.id)}
                              className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                              Delete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Page <span className="tabular-nums font-bold text-slate-800 dark:text-slate-200">{currentPage}</span>{' '}
                of <span className="tabular-nums font-bold text-slate-800 dark:text-slate-200">{pageCount}</span>
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => updateFilters({ page: Math.max(1, currentPage - 1) })}
                  className="rounded-xl border border-slate-200/90 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition enabled:hover:border-indigo-200 enabled:hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:enabled:hover:border-indigo-500/40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= pageCount}
                  onClick={() => updateFilters({ page: Math.min(pageCount, currentPage + 1) })}
                  className="rounded-xl border border-slate-200/90 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition enabled:hover:border-indigo-200 enabled:hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:enabled:hover:border-indigo-500/40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}

        <TransactionModal
          key={modalKey}
          open={modal.mode != null}
          title={modal.mode === 'add' ? 'Add transaction' : 'Edit transaction'}
          initial={modal.record}
          categories={categories}
          onClose={closeModal}
          onSave={handleSave}
        />
      </div>
    </section>
  )
}

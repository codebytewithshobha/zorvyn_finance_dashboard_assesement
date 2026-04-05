import { useApp } from '../context/AppContext'

/** Switches between read-only Viewer and full Admin capabilities */
export default function RoleSwitcher() {
  const { role, setRole } = useApp()

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
        Access
      </span>
      <div className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/80 p-1 shadow-inner dark:border-slate-700 dark:bg-slate-800/90">
        {['viewer', 'admin'].map((r) => {
          const active = role === r
          return (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                active
                  ? 'bg-white text-slate-900 shadow-md shadow-slate-900/10 ring-1 ring-slate-200/80 dark:bg-slate-700 dark:text-white dark:ring-slate-600'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {active && (
                <span className="absolute inset-x-2 -bottom-0.5 mx-auto h-0.5 max-w-[2rem] rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 dark:from-indigo-400 dark:to-violet-400" />
              )}
              <span className="relative">{r === 'viewer' ? 'Viewer' : 'Admin'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

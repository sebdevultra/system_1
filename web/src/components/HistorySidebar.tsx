import { Clock } from 'lucide-react'
import { useStore } from '../store/useStore'

export function HistorySidebar() {
  const history = useStore((s) => s.history)

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-1 overflow-y-auto border-r border-slate-200/60 p-3 transition-colors dark:border-dark-card lg:flex">
      <div className="flex items-center gap-2 px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
        <Clock size={12} />
        Hoy
      </div>

      {history.length === 0 && (
        <p className="px-2 text-xs leading-relaxed text-light-secondary/70 dark:text-dark-secondary/70">
          Sin prompts todavía. Optimiza uno y aparecerá aquí.
        </p>
      )}

      {history.map((entry) => (
        <button
          key={entry.id}
          type="button"
          className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-light-card dark:hover:bg-dark-card"
        >
          <span className="min-w-0">
            <span className="block truncate text-xs text-light-text dark:text-dark-text">{entry.snippet}</span>
            <span className="block text-[10px] text-light-secondary dark:text-dark-secondary">{entry.time}</span>
          </span>
          <span className="shrink-0 rounded-full bg-light-card px-1.5 py-0.5 text-[10px] font-medium text-light-secondary dark:bg-dark-card dark:text-dark-secondary">
            {entry.tokens} tk
          </span>
        </button>
      ))}
    </aside>
  )
}
import { Settings, Sparkles } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

const MODELS = ['GPT-5', 'Claude', 'Gemini']

export function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/60 bg-light-surface/80 px-5 py-3 backdrop-blur transition-colors dark:border-dark-card dark:bg-dark-surface/80">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-dark-primary to-dark-accent text-white shadow-lg shadow-dark-primary/30">
          <Sparkles size={18} />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-light-text dark:text-dark-text">TokenSaver</h1>
          <p className="text-[11px] leading-tight text-light-secondary dark:text-dark-secondary">Smart Prompt Compression</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-600 dark:text-dark-success sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-dark-success" />
          API
        </span>

        <div className="hidden items-center gap-1 rounded-full bg-light-card px-2.5 py-1 dark:bg-dark-card md:flex">
          {MODELS.map((model) => (
            <span
              key={model}
              title="Multi-modelo: próximamente"
              className="cursor-not-allowed rounded-full px-2 py-0.5 text-[11px] font-medium text-light-secondary opacity-70 dark:text-dark-secondary"
            >
              {model}
            </span>
          ))}
        </div>

        <button
          type="button"
          aria-label="Ajustes"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-light-secondary transition-colors hover:bg-light-card hover:text-light-text dark:text-dark-secondary dark:hover:bg-dark-card dark:hover:text-dark-text"
        >
          <Settings size={16} />
        </button>

        <ThemeToggle />
      </div>
    </header>
  )
}
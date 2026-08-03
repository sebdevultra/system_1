import { motion } from 'framer-motion'
import { Loader2, Sparkles } from 'lucide-react'
import { useStore } from '../store/useStore'
import { estimateTokens } from '../lib/utils'

export function PromptInput() {
  const text = useStore((s) => s.text)
  const setText = useStore((s) => s.setText)
  const status = useStore((s) => s.status)
  const optimize = useStore((s) => s.optimize)

  const loading = status === 'loading'
  const disabled = text.trim().length === 0 || loading
  const estimated = estimateTokens(text)

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-light-surface p-4 shadow-sm transition-colors dark:border-dark-card dark:bg-dark-surface">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
          Prompt Original
        </span>
        {text.trim() && (
          <span className="shrink-0 rounded-full bg-light-card px-2 py-0.5 text-[11px] font-medium text-light-secondary dark:bg-dark-card dark:text-dark-secondary">
            🇪🇸 ~{estimated} tokens
          </span>
        )}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Escribe tu prompt aquí..."
        className="w-full resize-none bg-transparent text-sm leading-relaxed text-light-text outline-none placeholder:text-slate-400 dark:text-dark-text dark:placeholder:text-dark-secondary/60"
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-light-secondary/80 dark:text-dark-secondary/80">
          {text.trim().length} caracteres
        </span>
        <motion.button
          type="button"
          whileHover={disabled ? undefined : { scale: 1.02 }}
          whileTap={disabled ? undefined : { scale: 0.97 }}
          onClick={optimize}
          disabled={disabled}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-dark-primary px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-dark-primary/30 transition-colors hover:bg-dark-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {loading ? 'Optimizando…' : 'Optimizar'}
        </motion.button>
      </div>
    </div>
  )
}
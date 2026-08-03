import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Trophy } from 'lucide-react'
import { useState } from 'react'
import { formatCost, getLanguageMeta } from '../lib/utils'
import { useStore } from '../store/useStore'
import { SavingsBar } from './SavingsBar'

export function ResultCard() {
  const result = useStore((s) => s.result)
  const [copied, setCopied] = useState(false)

  if (!result) return null

  const winner = result.winner
  const meta = getLanguageMeta(winner.language)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(winner.text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* sin permiso de portapapeles */
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-2xl border border-slate-200/70 bg-light-surface shadow-sm transition-colors dark:border-dark-card dark:bg-dark-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 px-5 py-3 dark:border-dark-card">
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
          <Trophy size={13} className="text-dark-warning" />
          Best Result
        </span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-light-text dark:text-dark-text">
          <span>{meta.flag}</span> {meta.label}
          <span className="font-medium text-light-secondary dark:text-dark-secondary">{winner.token_count} tokens</span>
        </span>
      </div>

      <div className="space-y-4 px-5 py-5">
        <SavingsBar percent={result.savings_percent} />

        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="rounded-full bg-light-card px-2.5 py-1 font-medium text-light-secondary dark:bg-dark-card dark:text-dark-secondary">
            {result.tokens_saved} tokens ahorrados
          </span>
          <span className="rounded-full bg-light-card px-2.5 py-1 font-medium text-light-secondary dark:bg-dark-card dark:text-dark-secondary">
            API cost {formatCost(result.original_cost)} → {formatCost(result.winner_cost)}
          </span>
        </div>

        <div className="rounded-xl bg-light-card p-4 dark:bg-dark-card">
          <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-light-text dark:text-dark-text">{winner.text}</p>
        </div>

        <button
          type="button"
          onClick={copy}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-dark-primary px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-dark-primary/30 transition-colors hover:bg-dark-primary-hover"
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="copied"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5"
              >
                <Check size={14} /> Copiado
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5"
              >
                <Copy size={14} /> Copy
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.section>
  )
}
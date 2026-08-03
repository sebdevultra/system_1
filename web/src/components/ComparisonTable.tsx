import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { getLanguageMeta } from '../lib/utils'
import { useStore } from '../store/useStore'

export function ComparisonTable() {
  const result = useStore((s) => s.result)
  const show = useStore((s) => s.showComparison)
  const toggle = useStore((s) => s.toggleComparison)

  if (!result) return null

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        className="flex cursor-pointer items-center gap-1 text-xs font-medium text-dark-primary transition-colors hover:text-dark-primary-hover dark:text-dark-accent"
      >
        Compare languages
        <motion.span animate={{ rotate: show ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex">
          <ChevronDown size={14} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {show && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[result.original, result.translated].map((item) => {
                const meta = getLanguageMeta(item.language)
                const isWinner = item.language === result.winner.language
                return (
                  <div
                    key={item.language}
                    className={`relative rounded-xl border bg-light-surface p-4 transition-colors dark:bg-dark-surface ${
                      isWinner
                        ? 'border-dark-success/60 dark:border-dark-success/40'
                        : 'border-slate-200/70 dark:border-dark-card'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-light-text dark:text-dark-text">
                        <span>{meta.flag}</span> {meta.label}
                      </span>
                      <span className="text-xs font-medium text-light-secondary dark:text-dark-secondary">
                        {item.token_count} tokens
                      </span>
                    </div>
                    <p className="line-clamp-3 text-xs leading-relaxed text-light-secondary dark:text-dark-secondary">
                      {item.text}
                    </p>
                    {isWinner && (
                      <span className="absolute -top-2 right-3 flex items-center gap-1 rounded-full bg-dark-success px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                        <Check size={10} /> Best Choice
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'

const STEPS = [
  'Analizando idioma…',
  'Traduciendo…',
  'Comprimiendo…',
  'Comparando…',
  'Seleccionando mejor versión…',
]

export function OptimizeProgress({ active }: { active: boolean }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!active) {
      setStep(0)
      return
    }
    const id = setInterval(() => {
      setStep((s) => (s >= STEPS.length - 1 ? s : s + 1))
    }, 450)
    return () => clearInterval(id)
  }, [active])

  if (!active) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200/70 bg-light-surface p-4 shadow-sm transition-colors dark:border-dark-card dark:bg-dark-surface"
    >
      <ul className="space-y-2">
        {STEPS.map((label, i) => {
          const done = i < step
          const current = i === step
          return (
            <li key={label} className="flex items-center gap-2 text-xs">
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  done
                    ? 'bg-dark-success text-white'
                    : current
                      ? 'bg-dark-accent/15 text-dark-accent'
                      : 'text-slate-300 dark:text-dark-secondary/50'
                }`}
              >
                {done ? (
                  <Check size={10} />
                ) : (
                  <span className={`h-1.5 w-1.5 rounded-full bg-current ${current ? 'animate-pulse' : ''}`} />
                )}
              </span>
              <span
                className={
                  current ? 'font-medium text-light-text dark:text-dark-text' : 'text-light-secondary dark:text-dark-secondary'
                }
              >
                {label}
              </span>
            </li>
          )
        })}
      </ul>
    </motion.div>
  )
}
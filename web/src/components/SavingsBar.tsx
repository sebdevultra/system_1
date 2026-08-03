import { motion } from 'framer-motion'

export function SavingsBar({ percent }: { percent: number }) {
  const width = Math.min(Math.max(percent, 0), 100)

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-xs font-semibold text-light-text dark:text-dark-text">Savings</span>
        <span className="text-lg font-bold text-dark-success">{percent.toFixed(1)}%</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-light-card dark:bg-dark-card">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${width}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-dark-primary to-dark-success"
        />
      </div>
    </div>
  )
}
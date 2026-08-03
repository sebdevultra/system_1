import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { ComparisonTable } from './components/ComparisonTable'
import { HistorySidebar } from './components/HistorySidebar'
import { OptimizeProgress } from './components/OptimizeProgress'
import { PromptInput } from './components/PromptInput'
import { ResultCard } from './components/ResultCard'
import { TopBar } from './components/TopBar'
import { useStore } from './store/useStore'

export default function App() {
  const status = useStore((s) => s.status)
  const error = useStore((s) => s.error)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', useStore.getState().theme === 'dark')
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-light-bg text-light-text transition-colors duration-300 dark:bg-dark-bg dark:text-dark-text">
      <TopBar />

      <div className="flex flex-1">
        <HistorySidebar />

        <main className="mx-auto w-full max-w-3xl flex-1 space-y-4 px-4 py-6 sm:px-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Optimiza tu prompt</h2>
            <p className="mt-0.5 text-xs text-light-secondary dark:text-dark-secondary">
              Traduce automáticamente y elige la versión que menos tokens consume.
            </p>
          </div>

          <PromptInput />
          <OptimizeProgress active={status === 'loading'} />

          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-dark-danger/40 bg-dark-danger/10 px-4 py-3 text-xs text-dark-danger"
            >
              {error}
            </motion.div>
          )}

          {status === 'done' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <ResultCard />
              <ComparisonTable />
            </motion.div>
          )}
        </main>
      </div>
    </div>
  )
}
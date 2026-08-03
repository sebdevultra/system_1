import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useStore } from '../store/useStore'

export function ThemeToggle() {
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const dark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Cambiar tema día/noche"
      className="relative h-8 w-16 cursor-pointer rounded-full bg-light-card ring-1 ring-inset ring-slate-300/40 transition-colors duration-300 dark:bg-dark-card dark:ring-white/10"
    >
      <span
        className="absolute top-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md"
        style={{ transition: 'left 300ms cubic-bezier(0.4, 0, 0.2, 1)', left: dark ? 34 : 2 }}
      >
        <motion.span
          key={dark ? 'moon' : 'sun'}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="flex items-center justify-center"
        >
          {dark ? <Moon size={14} className="text-dark-primary" /> : <Sun size={14} className="text-light-accent" />}
        </motion.span>
      </span>
    </button>
  )
}
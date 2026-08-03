import { create } from 'zustand'
import { optimize as optimizeApi } from '../lib/api'
import type { ComparisonResult, HistoryEntry } from '../types'

export type Status = 'idle' | 'loading' | 'done' | 'error'

interface AppState {
  theme: 'dark' | 'light'
  toggleTheme: () => void
  text: string
  setText: (t: string) => void
  status: Status
  error: string | null
  result: ComparisonResult | null
  optimize: () => Promise<void>
  history: HistoryEntry[]
  addHistory: (entry: HistoryEntry) => void
  showComparison: boolean
  toggleComparison: () => void
}

export const useStore = create<AppState>((set, get) => ({
  theme: 'dark',
  toggleTheme: () => {
    const theme = get().theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    set({ theme })
  },

  text: '',
  setText: (text) => set({ text }),

  status: 'idle',
  error: null,
  result: null,

  optimize: async () => {
    const text = get().text.trim()
    if (!text) return
    set({ status: 'loading', error: null })
    try {
      const result = await optimizeApi(text)
      set({ status: 'done', result })
      get().addHistory({
        id: Date.now(),
        snippet: text.length > 40 ? `${text.slice(0, 40)}…` : text,
        tokens: result.winner.token_count,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })
    } catch (e) {
      set({ status: 'error', error: e instanceof Error ? e.message : 'Error inesperado' })
    }
  },

  history: [],
  addHistory: (entry) => set((s) => ({ history: [entry, ...s.history].slice(0, 50) })),

  showComparison: false,
  toggleComparison: () => set((s) => ({ showComparison: !s.showComparison })),
}))
export interface TokenAnalysis {
  language: string
  text: string
  token_count: number
}

export interface ComparisonResult {
  original: TokenAnalysis
  translated: TokenAnalysis
  winner: TokenAnalysis
  savings_percent: number
  tokens_saved: number
  original_cost: number
  winner_cost: number
  cost_saved: number
}

export interface HistoryEntry {
  id: number
  snippet: string
  tokens: number
  time: string
}
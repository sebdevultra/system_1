const LANGUAGE_META: Record<string, { flag: string; label: string }> = {
  Español: { flag: '🇪🇸', label: 'Spanish' },
  Inglés: { flag: '🇺🇸', label: 'English' },
}

export function getLanguageMeta(lang: string): { flag: string; label: string } {
  return LANGUAGE_META[lang] ?? { flag: '🌐', label: lang }
}

export function estimateTokens(text: string): number {
  return Math.ceil(text.trim().length / 4)
}

export function formatCost(value: number): string {
  return value >= 0.01 ? `$${value.toFixed(3)}` : `$${value.toFixed(4)}`
}
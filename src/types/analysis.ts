export type Confidence = 'low' | 'med' | 'high'

export interface NotableCard {
  name: string
  estimated_value_usd: number
  confidence: Confidence
}

export interface AnalysisResult {
  card_count_estimate: { low: number; high: number; confidence: Confidence }
  categories_detected: string[]
  notable_cards: NotableCard[]
  condition_summary: string
  value_estimate_usd: { low: number; median: number; high: number }
  recommended_offer_usd: { low: number; high: number }
  opening_bid_usd: number
  max_bid_usd: number
  red_flags: string[]
  reasoning: string
}

export interface InputImage {
  id: string
  filename: string
  mime: string
  base64: string
  sizeBytes: number
  previewUrl: string
}

export interface InputHints {
  title?: string
  askingPriceUsd?: number
  marketplace?: string
  category?: string
  region?: string
  shippingUsd?: number
}

export interface HistoryEntry {
  id: string
  createdAt: number
  modelUsed: string
  description: string
  hints: InputHints
  imagePreviews: string[]
  result: AnalysisResult
  usage: { inputTokens: number; outputTokens: number; estCostUsd: number }
}

export type ModelChoice = 'claude-haiku-4-5-20251001' | 'claude-sonnet-4-6' | 'claude-opus-4-7'

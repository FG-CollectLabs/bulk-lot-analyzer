import type { ModelChoice } from '../types/analysis'

const PRICING: Record<ModelChoice, { inputPerM: number; outputPerM: number }> = {
  'claude-haiku-4-5-20251001': { inputPerM: 0.8, outputPerM: 4 },
  'claude-sonnet-4-6':         { inputPerM: 3,   outputPerM: 15 },
  'claude-opus-4-7':           { inputPerM: 15,  outputPerM: 75 },
}

export function estimateCostUsd(
  model: ModelChoice,
  inputTokens: number,
  outputTokens: number,
): number {
  const p = PRICING[model]
  const cost = (inputTokens * p.inputPerM + outputTokens * p.outputPerM) / 1_000_000
  return Math.round(cost * 10000) / 10000
}

export function formatCost(usd: number): string {
  return `$${usd.toFixed(4)}`
}

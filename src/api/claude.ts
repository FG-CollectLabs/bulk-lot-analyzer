import Anthropic from '@anthropic-ai/sdk'
import type { AnalysisResult, InputImage, InputHints, ModelChoice, HistoryEntry } from '../types/analysis'
import { SYSTEM_PROMPT, RETRY_INSTRUCTION, buildUserText } from './prompts'
import { estimateCostUsd } from './cost'

interface AnalyzeArgs {
  apiKey: string
  model: ModelChoice
  images: InputImage[]
  description: string
  hints: InputHints
  targetMarginPct: number
}

export interface AnalyzeOutcome {
  result: AnalysisResult
  usage: HistoryEntry['usage']
}

function buildImageBlocks(images: InputImage[]): Anthropic.ImageBlockParam[] {
  return images.map(img => ({
    type: 'image' as const,
    source: {
      type: 'base64' as const,
      media_type: (img.mime || 'image/jpeg') as Anthropic.Base64ImageSource['media_type'],
      data: img.base64,
    },
  }))
}

function stripFences(s: string): string {
  return s.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim()
}

function tryParse(text: string): AnalysisResult | null {
  try {
    return JSON.parse(stripFences(text)) as AnalysisResult
  } catch {
    return null
  }
}

export async function analyzeLot(args: AnalyzeArgs): Promise<AnalyzeOutcome> {
  const client = new Anthropic({ apiKey: args.apiKey, dangerouslyAllowBrowser: true })

  const userText = buildUserText({
    description: args.description,
    title: args.hints.title,
    askingPriceUsd: args.hints.askingPriceUsd,
    marketplace: args.hints.marketplace,
    category: args.hints.category,
    region: args.hints.region,
    shippingUsd: args.hints.shippingUsd,
    targetMarginPct: args.targetMarginPct,
  })

  const userContent: Anthropic.ContentBlockParam[] = [
    ...buildImageBlocks(args.images),
    { type: 'text', text: userText },
  ]

  const first = await client.messages.create({
    model: args.model,
    max_tokens: 2000,
    temperature: 0.2,
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userContent }],
  })

  const firstText = first.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map(b => b.text).join('\n').trim()

  let parsed = tryParse(firstText)
  let totalInput = first.usage.input_tokens
  let totalOutput = first.usage.output_tokens

  if (!parsed) {
    const retry = await client.messages.create({
      model: args.model,
      max_tokens: 2000,
      temperature: 0,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: [
        { role: 'user', content: userContent },
        { role: 'assistant', content: [{ type: 'text', text: firstText }] },
        { role: 'user', content: [{ type: 'text', text: RETRY_INSTRUCTION }] },
      ],
    })
    const retryText = retry.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map(b => b.text).join('\n').trim()
    parsed = tryParse(retryText)
    totalInput += retry.usage.input_tokens
    totalOutput += retry.usage.output_tokens
    if (!parsed) {
      throw new Error(
        `Model did not return valid JSON after retry. Raw response:\n${retryText.slice(0, 500)}`,
      )
    }
  }

  return {
    result: parsed,
    usage: {
      inputTokens: totalInput,
      outputTokens: totalOutput,
      estCostUsd: estimateCostUsd(args.model, totalInput, totalOutput),
    },
  }
}

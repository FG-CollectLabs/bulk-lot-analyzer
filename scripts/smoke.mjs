#!/usr/bin/env node
// Smoke test: call Claude with 1–N images + a description, print parsed JSON.
//
// Usage:
//   ANTHROPIC_API_KEY=sk-ant-... node scripts/smoke.mjs path/to/img1.jpg path/to/img2.jpg "seller description text"
//
// Last positional arg is the description if it doesn't end with an image
// extension. If only images are passed, description defaults to "(none)".

import fs from 'node:fs/promises'
import path from 'node:path'
import Anthropic from '@anthropic-ai/sdk'

const apiKey = process.env.ANTHROPIC_API_KEY
if (!apiKey) {
  console.error('Set ANTHROPIC_API_KEY')
  process.exit(1)
}

const args = process.argv.slice(2)
if (!args.length) {
  console.error('Usage: node scripts/smoke.mjs <img1> [img2 ...] [description]')
  process.exit(1)
}

const IMG_EXT = /\.(jpe?g|png|webp|gif)$/i
const last = args[args.length - 1]
const lastIsImage = IMG_EXT.test(last)
const imagePaths = lastIsImage ? args : args.slice(0, -1)
const description = lastIsImage ? '(none)' : last

const mimeFor = (p) => {
  const ext = path.extname(p).toLowerCase()
  return ext === '.png' ? 'image/png'
    : ext === '.webp' ? 'image/webp'
    : ext === '.gif' ? 'image/gif'
    : 'image/jpeg'
}

const images = await Promise.all(imagePaths.map(async (p) => ({
  mime: mimeFor(p),
  data: (await fs.readFile(p)).toString('base64'),
})))

const systemPrompt = (await fs.readFile(new URL('../src/api/prompts.ts', import.meta.url), 'utf8'))
  .match(/SYSTEM_PROMPT = `([\s\S]*?)`/)[1]
  .replace(/\\`/g, '`')

const client = new Anthropic({ apiKey })

const res = await client.messages.create({
  model: 'claude-sonnet-4-6',
  max_tokens: 2000,
  temperature: 0.2,
  system: systemPrompt,
  messages: [{
    role: 'user',
    content: [
      ...images.map(img => ({
        type: 'image',
        source: { type: 'base64', media_type: img.mime, data: img.data },
      })),
      {
        type: 'text',
        text: `Seller description:\n${description}\n\ntarget_margin_pct = 0.55\n\nReturn only the JSON object specified in the system prompt.`,
      },
    ],
  }],
})

const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('\n')
const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim()

try {
  const parsed = JSON.parse(cleaned)
  console.log(JSON.stringify(parsed, null, 2))
  console.error(`\n[usage] in=${res.usage.input_tokens} out=${res.usage.output_tokens}`)
} catch (e) {
  console.error('Failed to parse JSON. Raw response:')
  console.error(text)
  process.exit(2)
}

# Bulk Lot Analyzer

Buyer-side sanity check for eBay card lot bidding. Drag-and-drop the listing photos, paste the seller's description, and get a structured appraisal from Claude: estimated card count, condition, value range, recommended offer range, opening bid, max bid, and red flags to re-check before bidding.

Supports Pokemon, MTG, sports (raw + graded), Weiss Schwarz, and other TCGs.

## How it works

- Pure frontend (Vite + React 19 + TypeScript). No server.
- You provide your own Claude API key. It's stored only in your browser via `localforage` and sent directly to Anthropic — it never touches anyone else's server.
- Multimodal call: images + description go to Claude in a single request. The response is a strict JSON appraisal.

## Cost per analysis

Default model: `claude-sonnet-4-6`. Roughly **$0.025–$0.07 per lot** depending on photo count and output length. Opus 4.7 is available as a fallback at ~5× the cost.

## Local dev

```sh
npm install
npm run dev
```

Open the URL Vite prints, click **Set API key**, paste your `sk-ant-...` key, then drop in images and a description.

## Smoke test (no UI)

```sh
ANTHROPIC_API_KEY=sk-ant-... npm run smoke -- path/to/img1.jpg path/to/img2.jpg "seller description text"
```

## Deploy

Push to `main` — GitHub Actions deploys to GitHub Pages at `https://fg-collectlabs.github.io/bulk-lot-analyzer/`.

## Roadmap

See `FG-CollectLabs/.github/projects/bulk-lot-analyzer/` for `ARCHITECTURE.md`, `TODO.md`, and `PROMPT-DESIGN.md`.

- V1: LLM-only estimates, BYO key, local history
- V2: market-tracker comps via Claude tool use (grounds value estimates in real recent sales)
- V3: eBay URL paste → auto-fetch photos + description

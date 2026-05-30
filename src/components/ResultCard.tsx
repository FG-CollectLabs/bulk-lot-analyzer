import type { AnalysisResult, HistoryEntry } from '../types/analysis'
import { formatCost } from '../api/cost'

interface Props {
  result: AnalysisResult
  usage: HistoryEntry['usage']
  modelUsed: string
}

function Money({ value }: { value: number }) {
  return <span>${value.toLocaleString()}</span>
}

export function ResultCard({ result, usage, modelUsed }: Props) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-4 space-y-3 text-sm">
      <div className="flex justify-between items-baseline">
        <h2 className="text-lg font-semibold text-sky-300">Appraisal</h2>
        <span className="text-xs text-slate-500">
          {modelUsed} · {usage.inputTokens.toLocaleString()} in / {usage.outputTokens.toLocaleString()} out · {formatCost(usage.estCostUsd)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-slate-400 text-xs uppercase">Card count</div>
          <div>{result.card_count_estimate.low}–{result.card_count_estimate.high} <span className="text-slate-500">({result.card_count_estimate.confidence})</span></div>
        </div>
        <div>
          <div className="text-slate-400 text-xs uppercase">Categories</div>
          <div className="flex flex-wrap gap-1">
            {result.categories_detected.map(c => (
              <span key={c} className="bg-slate-800 px-2 py-0.5 rounded text-xs">{c}</span>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="text-slate-400 text-xs uppercase">Condition</div>
        <div>{result.condition_summary}</div>
      </div>

      <div className="grid grid-cols-3 gap-3 bg-slate-950 rounded p-3">
        <div>
          <div className="text-slate-400 text-xs uppercase">Value low</div>
          <div className="text-lg"><Money value={result.value_estimate_usd.low} /></div>
        </div>
        <div>
          <div className="text-slate-400 text-xs uppercase">Median</div>
          <div className="text-lg"><Money value={result.value_estimate_usd.median} /></div>
        </div>
        <div>
          <div className="text-slate-400 text-xs uppercase">High</div>
          <div className="text-lg"><Money value={result.value_estimate_usd.high} /></div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 bg-emerald-950/40 border border-emerald-900/50 rounded p-3">
        <div>
          <div className="text-emerald-400 text-xs uppercase">Opening bid</div>
          <div className="text-lg"><Money value={result.opening_bid_usd} /></div>
        </div>
        <div>
          <div className="text-emerald-400 text-xs uppercase">Recommended offer</div>
          <div className="text-lg"><Money value={result.recommended_offer_usd.low} /> – <Money value={result.recommended_offer_usd.high} /></div>
        </div>
        <div>
          <div className="text-emerald-400 text-xs uppercase">Max bid</div>
          <div className="text-lg"><Money value={result.max_bid_usd} /></div>
        </div>
      </div>

      {result.notable_cards.length > 0 && (
        <div>
          <div className="text-slate-400 text-xs uppercase mb-1">Notable cards</div>
          <ul className="space-y-1">
            {result.notable_cards.map((c, i) => (
              <li key={i} className="flex justify-between border-b border-slate-800 pb-1">
                <span>{c.name} <span className="text-slate-500 text-xs">({c.confidence})</span></span>
                <Money value={c.estimated_value_usd} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.red_flags.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-900/50 rounded p-3">
          <div className="text-amber-400 text-xs uppercase mb-1">Red flags</div>
          <ul className="list-disc list-inside text-amber-100/90">
            {result.red_flags.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>
      )}

      <div>
        <div className="text-slate-400 text-xs uppercase">Reasoning</div>
        <p className="text-slate-200">{result.reasoning}</p>
      </div>
    </div>
  )
}

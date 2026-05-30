import { useEffect, useState } from 'react'
import { getHistory, deleteHistoryEntry } from '../store/storage'
import type { HistoryEntry } from '../types/analysis'
import { formatCost } from '../api/cost'

interface Props { onSelect: (e: HistoryEntry) => void }

export function HistoryList({ onSelect }: Props) {
  const [entries, setEntries] = useState<HistoryEntry[]>([])

  useEffect(() => { getHistory().then(setEntries) }, [])

  async function remove(id: string) {
    await deleteHistoryEntry(id)
    setEntries(es => es.filter(e => e.id !== id))
  }

  if (!entries.length) {
    return <p className="text-slate-500 text-sm">No past analyses yet.</p>
  }

  return (
    <ul className="space-y-2">
      {entries.map(e => (
        <li key={e.id} className="bg-slate-900 border border-slate-800 rounded p-3 flex justify-between gap-3">
          <button onClick={() => onSelect(e)} className="text-left flex-1">
            <div className="text-sm">
              {e.result.card_count_estimate.low}–{e.result.card_count_estimate.high} cards · value ${e.result.value_estimate_usd.median} · offer ${e.result.recommended_offer_usd.low}–${e.result.recommended_offer_usd.high}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {new Date(e.createdAt).toLocaleString()} · {e.modelUsed} · {formatCost(e.usage.estCostUsd)}
            </div>
            {e.description && (
              <div className="text-xs text-slate-400 mt-1 line-clamp-1">{e.description.slice(0, 100)}</div>
            )}
          </button>
          <button onClick={() => remove(e.id)} className="text-rose-400 text-xs self-start hover:underline">delete</button>
        </li>
      ))}
    </ul>
  )
}

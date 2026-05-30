import { useState } from 'react'
import { useSettingsStore } from '../store/useSettingsStore'
import type { ModelChoice } from '../types/analysis'

interface Props { open: boolean; onClose: () => void }

export function SettingsModal({ open, onClose }: Props) {
  const apiKey = useSettingsStore(s => s.apiKey)
  const keyFromEnv = useSettingsStore(s => s.keyFromEnv)
  const model = useSettingsStore(s => s.model)
  const targetMarginPct = useSettingsStore(s => s.targetMarginPct)
  const openingBidFloorUsd = useSettingsStore(s => s.openingBidFloorUsd)
  const setKey = useSettingsStore(s => s.setKey)
  const clearKey = useSettingsStore(s => s.clearKey)
  const update = useSettingsStore(s => s.update)

  const [pendingKey, setPendingKey] = useState('')

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-5 w-full max-w-md space-y-4" onClick={e => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">Settings</h2>

        <div>
          <label className="block text-xs uppercase text-slate-400 mb-1">Claude API key</label>
          {keyFromEnv ? (
            <div className="bg-slate-800 rounded p-2">
              <span className="text-emerald-400 text-sm">Pre-configured (build environment)</span>
            </div>
          ) : apiKey ? (
            <div className="flex items-center justify-between bg-slate-800 rounded p-2">
              <span className="text-emerald-400 text-sm">Key stored (sk-…{apiKey.slice(-4)})</span>
              <button onClick={clearKey} className="text-rose-400 text-xs hover:underline">Clear</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="password"
                value={pendingKey}
                onChange={e => setPendingKey(e.target.value)}
                placeholder="sk-ant-..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded p-2 text-sm"
              />
              <button
                onClick={() => { if (pendingKey.trim()) { setKey(pendingKey.trim()); setPendingKey('') } }}
                className="bg-sky-700 hover:bg-sky-600 px-3 rounded text-sm"
              >Save</button>
            </div>
          )}
          <p className="text-xs text-slate-500 mt-1">Stored only in this browser. Requests go directly to Anthropic.</p>
        </div>

        <div>
          <label className="block text-xs uppercase text-slate-400 mb-1">Model</label>
          <select
            value={model}
            onChange={e => update({ model: e.target.value as ModelChoice })}
            className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm"
          >
            <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 (default, ~$0.003/lot)</option>
            <option value="claude-sonnet-4-6">Claude Sonnet 4.6 (~$0.04/lot)</option>
            <option value="claude-opus-4-7">Claude Opus 4.7 (~$0.18/lot)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs uppercase text-slate-400 mb-1">Target margin (% of low value)</label>
          <input
            type="number" step="0.05" min={0.1} max={1}
            value={targetMarginPct}
            onChange={e => update({ targetMarginPct: Number(e.target.value) })}
            className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm"
          />
          <p className="text-xs text-slate-500 mt-1">0.55 = offer ~55% of conservative low value.</p>
        </div>

        <div>
          <label className="block text-xs uppercase text-slate-400 mb-1">Opening bid floor (USD)</label>
          <input
            type="number" step="1" min={0}
            value={openingBidFloorUsd}
            onChange={e => update({ openingBidFloorUsd: Number(e.target.value) })}
            className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button onClick={onClose} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm">Close</button>
        </div>
      </div>
    </div>
  )
}

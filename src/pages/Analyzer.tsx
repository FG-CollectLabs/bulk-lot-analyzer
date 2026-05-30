import { useState } from 'react'
import { v4 as uuid } from 'uuid'
import { useAnalyzerStore } from '../store/useAnalyzerStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { DropZone } from '../components/DropZone'
import { DescriptionInput } from '../components/DescriptionInput'
import { ResultCard } from '../components/ResultCard'
import { SettingsModal } from '../components/SettingsModal'
import { analyzeLot } from '../api/claude'
import { appendHistory } from '../store/storage'

export function Analyzer() {
  const apiKey = useSettingsStore(s => s.apiKey)
  const model = useSettingsStore(s => s.model)
  const targetMarginPct = useSettingsStore(s => s.targetMarginPct)

  const images = useAnalyzerStore(s => s.images)
  const description = useAnalyzerStore(s => s.description)
  const hints = useAnalyzerStore(s => s.hints)
  const status = useAnalyzerStore(s => s.status)
  const errorMessage = useAnalyzerStore(s => s.errorMessage)
  const result = useAnalyzerStore(s => s.result)
  const lastUsage = useAnalyzerStore(s => s.lastUsage)
  const startAnalysis = useAnalyzerStore(s => s.startAnalysis)
  const setError = useAnalyzerStore(s => s.setError)
  const setResult = useAnalyzerStore(s => s.setResult)
  const reset = useAnalyzerStore(s => s.reset)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const ready = !!apiKey && images.length > 0 && status !== 'analyzing'

  async function run() {
    if (!apiKey) { setSettingsOpen(true); return }
    startAnalysis()
    try {
      const { result, usage } = await analyzeLot({
        apiKey, model, images, description, hints, targetMarginPct,
      })
      setResult(result, usage)
      await appendHistory({
        id: uuid(),
        createdAt: Date.now(),
        modelUsed: model,
        description,
        hints,
        imagePreviews: [],
        result,
        usage,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-sky-300">Bulk Lot Analyzer</h1>
        <button onClick={() => setSettingsOpen(true)} className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded text-sm border border-slate-700">
          {apiKey ? 'Settings' : 'Set API key'}
        </button>
      </header>

      <DropZone />
      <DescriptionInput />

      <div className="flex gap-2">
        <button
          disabled={!ready}
          onClick={run}
          className="bg-sky-700 hover:bg-sky-600 disabled:bg-slate-800 disabled:text-slate-500 px-4 py-2 rounded text-sm font-medium"
        >
          {status === 'analyzing' ? 'Analyzing…' : 'Analyze'}
        </button>
        <button onClick={reset} className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded text-sm border border-slate-700">Reset</button>
      </div>

      {status === 'error' && errorMessage && (
        <div className="bg-rose-950/40 border border-rose-900/50 rounded p-3 text-sm text-rose-200 whitespace-pre-wrap">
          {errorMessage}
        </div>
      )}

      {result && lastUsage && (
        <ResultCard result={result} usage={lastUsage} modelUsed={model} />
      )}

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

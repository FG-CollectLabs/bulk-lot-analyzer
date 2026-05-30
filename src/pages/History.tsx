import { useNavigate } from 'react-router-dom'
import { HistoryList } from '../components/HistoryList'
import { useAnalyzerStore } from '../store/useAnalyzerStore'

export function History() {
  const navigate = useNavigate()
  const loadHistoryEntry = useAnalyzerStore(s => s.loadHistoryEntry)

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-sky-300">History</h1>
        <button onClick={() => navigate('/')} className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded text-sm border border-slate-700">← Analyzer</button>
      </header>

      <HistoryList onSelect={e => { loadHistoryEntry(e); navigate('/') }} />
    </div>
  )
}

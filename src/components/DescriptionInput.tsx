import { useAnalyzerStore } from '../store/useAnalyzerStore'

export function DescriptionInput() {
  const description = useAnalyzerStore(s => s.description)
  const setDescription = useAnalyzerStore(s => s.setDescription)
  const hints = useAnalyzerStore(s => s.hints)
  const setHints = useAnalyzerStore(s => s.setHints)

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm text-slate-300 mb-1">Seller description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={6}
          className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-100"
          placeholder="Paste the eBay listing description here..."
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <input
          value={hints.category ?? ''}
          onChange={e => setHints({ ...hints, category: e.target.value || undefined })}
          placeholder="Category hint (e.g. pokemon-modern)"
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        />
        <input
          value={hints.region ?? ''}
          onChange={e => setHints({ ...hints, region: e.target.value || undefined })}
          placeholder="Region (e.g. US)"
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        />
        <input
          type="number"
          value={hints.shippingUsd ?? ''}
          onChange={e => setHints({ ...hints, shippingUsd: e.target.value ? Number(e.target.value) : undefined })}
          placeholder="Shipping (USD)"
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        />
      </div>
    </div>
  )
}

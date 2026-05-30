import { useAnalyzerStore } from '../store/useAnalyzerStore'

const MARKETPLACES = ['eBay', 'Facebook Marketplace', 'Mercari', 'TCGPlayer', 'Whatnot', 'Other']

export function DescriptionInput() {
  const description = useAnalyzerStore(s => s.description)
  const setDescription = useAnalyzerStore(s => s.setDescription)
  const hints = useAnalyzerStore(s => s.hints)
  const setHints = useAnalyzerStore(s => s.setHints)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <input
          value={hints.title ?? ''}
          onChange={e => setHints({ ...hints, title: e.target.value || undefined })}
          placeholder="Listing title"
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm col-span-2"
        />
        <input
          type="number"
          value={hints.askingPriceUsd ?? ''}
          onChange={e => setHints({ ...hints, askingPriceUsd: e.target.value ? Number(e.target.value) : undefined })}
          placeholder="Asking price (USD)"
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm"
        />
        <select
          value={hints.marketplace ?? ''}
          onChange={e => setHints({ ...hints, marketplace: e.target.value || undefined })}
          className="bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-300"
        >
          <option value="">Marketplace…</option>
          {MARKETPLACES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm text-slate-300 mb-1">Seller description</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={6}
          className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-100"
          placeholder="Paste the listing description here..."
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

import { useCallback, useRef, useState } from 'react'
import { useAnalyzerStore } from '../store/useAnalyzerStore'

export function DropZone() {
  const images = useAnalyzerStore(s => s.images)
  const addImages = useAnalyzerStore(s => s.addImages)
  const removeImage = useAnalyzerStore(s => s.removeImage)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [active, setActive] = useState(false)

  const onDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault(); setActive(false)
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    if (files.length) await addImages(files)
  }, [addImages])

  const onPickFiles = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter(f => f.type.startsWith('image/'))
    if (files.length) await addImages(files)
    e.target.value = ''
  }, [addImages])

  return (
    <div>
      <div
        onDragOver={e => { e.preventDefault(); setActive(true) }}
        onDragLeave={() => setActive(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition ${active ? 'dropzone-active' : 'border-slate-700 hover:border-slate-500'}`}
      >
        <p className="text-slate-300">Drop lot photos here, or click to pick (max 10)</p>
        <p className="text-xs text-slate-500 mt-1">JPG / PNG / WEBP — converted to base64 in your browser</p>
        <input ref={inputRef} type="file" multiple accept="image/*" hidden onChange={onPickFiles} />
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-5 gap-2 mt-3">
          {images.map(img => (
            <div key={img.id} className="relative group">
              <img src={img.previewUrl} alt={img.filename} className="w-full h-24 object-cover rounded border border-slate-700" />
              <button
                onClick={() => removeImage(img.id)}
                className="absolute top-1 right-1 bg-black/70 text-white text-xs px-1.5 rounded opacity-0 group-hover:opacity-100"
              >×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

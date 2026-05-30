import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import type { AnalysisResult, InputImage, InputHints, HistoryEntry } from '../types/analysis'

type Status = 'idle' | 'analyzing' | 'done' | 'error'

interface AnalyzerState {
  images: InputImage[]
  description: string
  hints: InputHints
  status: Status
  errorMessage: string | null
  result: AnalysisResult | null
  lastUsage: HistoryEntry['usage'] | null

  addImages: (files: File[]) => Promise<void>
  removeImage: (id: string) => void
  reorderImages: (ids: string[]) => void
  setDescription: (s: string) => void
  setHints: (h: InputHints) => void
  reset: () => void

  startAnalysis: () => void
  setError: (msg: string) => void
  setResult: (r: AnalysisResult, usage: HistoryEntry['usage']) => void
  loadHistoryEntry: (e: HistoryEntry) => void
}

async function fileToInputImage(file: File): Promise<InputImage> {
  const buf = await file.arrayBuffer()
  const bytes = new Uint8Array(buf)
  let binary = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  const base64 = btoa(binary)
  return {
    id: uuid(),
    filename: file.name,
    mime: file.type || 'image/jpeg',
    base64,
    sizeBytes: file.size,
    previewUrl: URL.createObjectURL(file),
  }
}

export const useAnalyzerStore = create<AnalyzerState>((set, get) => ({
  images: [],
  description: '',
  hints: {},
  status: 'idle',
  errorMessage: null,
  result: null,
  lastUsage: null,

  async addImages(files) {
    const existing = get().images
    const remaining = Math.max(0, 10 - existing.length)
    const accepted = files.slice(0, remaining)
    const next = await Promise.all(accepted.map(fileToInputImage))
    set({ images: [...existing, ...next] })
  },

  removeImage(id) {
    const img = get().images.find(i => i.id === id)
    if (img) URL.revokeObjectURL(img.previewUrl)
    set({ images: get().images.filter(i => i.id !== id) })
  },

  reorderImages(ids) {
    const map = new Map(get().images.map(i => [i.id, i]))
    set({ images: ids.map(id => map.get(id)!).filter(Boolean) })
  },

  setDescription(s) { set({ description: s }) },
  setHints(h) { set({ hints: h }) },

  reset() {
    for (const img of get().images) URL.revokeObjectURL(img.previewUrl)
    set({
      images: [], description: '', hints: {},
      status: 'idle', errorMessage: null, result: null, lastUsage: null,
    })
  },

  startAnalysis() {
    set({ status: 'analyzing', errorMessage: null, result: null, lastUsage: null })
  },

  setError(msg) {
    set({ status: 'error', errorMessage: msg })
  },

  setResult(result, usage) {
    set({ status: 'done', result, lastUsage: usage })
  },

  loadHistoryEntry(e) {
    set({
      images: [],
      description: e.description,
      hints: e.hints,
      status: 'done',
      errorMessage: null,
      result: e.result,
      lastUsage: e.usage,
    })
  },
}))

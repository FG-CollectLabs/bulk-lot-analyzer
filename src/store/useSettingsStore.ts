import { create } from 'zustand'
import {
  getApiKey, setApiKey, clearApiKey,
  getSettings, saveSettings, type PersistedSettings,
} from './storage'
import type { ModelChoice } from '../types/analysis'

interface SettingsState {
  apiKey: string | null
  model: ModelChoice
  targetMarginPct: number
  openingBidFloorUsd: number
  loaded: boolean

  load: () => Promise<void>
  setKey: (key: string) => Promise<void>
  clearKey: () => Promise<void>
  update: (patch: Partial<PersistedSettings>) => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  apiKey: null,
  model: 'claude-sonnet-4-6',
  targetMarginPct: 0.55,
  openingBidFloorUsd: 1,
  loaded: false,

  async load() {
    const [key, s] = await Promise.all([getApiKey(), getSettings()])
    set({ apiKey: key, ...s, loaded: true })
  },

  async setKey(key) {
    await setApiKey(key)
    set({ apiKey: key })
  },

  async clearKey() {
    await clearApiKey()
    set({ apiKey: null })
  },

  async update(patch) {
    const current: PersistedSettings = {
      model: get().model,
      targetMarginPct: get().targetMarginPct,
      openingBidFloorUsd: get().openingBidFloorUsd,
    }
    const next = { ...current, ...patch }
    await saveSettings(next)
    set(next)
  },
}))

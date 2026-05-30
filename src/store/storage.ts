import localforage from 'localforage'
import type { HistoryEntry, ModelChoice } from '../types/analysis'

const keyStore = localforage.createInstance({ name: 'fg-bla-key' })
const settingsStore = localforage.createInstance({ name: 'fg-bla-settings' })
const historyStore = localforage.createInstance({ name: 'fg-bla-history' })

export interface PersistedSettings {
  model: ModelChoice
  targetMarginPct: number
  openingBidFloorUsd: number
}

const DEFAULT_SETTINGS: PersistedSettings = {
  model: 'claude-haiku-4-5-20251001',
  targetMarginPct: 0.55,
  openingBidFloorUsd: 1,
}

export async function getApiKey(): Promise<string | null> {
  return (await keyStore.getItem<string>('apiKey')) ?? null
}

export async function setApiKey(key: string): Promise<void> {
  await keyStore.setItem('apiKey', key)
}

export async function clearApiKey(): Promise<void> {
  await keyStore.removeItem('apiKey')
}

export async function getSettings(): Promise<PersistedSettings> {
  const s = await settingsStore.getItem<PersistedSettings>('settings')
  return { ...DEFAULT_SETTINGS, ...(s ?? {}) }
}

export async function saveSettings(s: PersistedSettings): Promise<void> {
  await settingsStore.setItem('settings', s)
}

export async function getHistory(): Promise<HistoryEntry[]> {
  const list = await historyStore.getItem<HistoryEntry[]>('list')
  return list ?? []
}

export async function appendHistory(entry: HistoryEntry): Promise<void> {
  const list = await getHistory()
  list.unshift(entry)
  await historyStore.setItem('list', list.slice(0, 200))
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  const list = await getHistory()
  await historyStore.setItem('list', list.filter(e => e.id !== id))
}

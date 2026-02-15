/**
 * localStorage persistence for JD analysis history.
 * No external APIs. Works offline.
 */

import { validateEntry } from './schema'

const STORAGE_KEY = 'placement_prep_jd_history'

function generateId() {
  return `jd_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function saveAnalysis(entry) {
  const { entries } = getAll()
  const newEntry = {
    ...entry,
    id: entry.id || generateId(),
    createdAt: entry.createdAt || new Date().toISOString(),
    updatedAt: entry.updatedAt || new Date().toISOString(),
  }
  const list = [newEntry, ...entries]
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    return newEntry.id
  } catch (e) {
    console.warn('localStorage save failed:', e)
    return null
  }
}

export function getAll() {
  let corruptedCount = 0
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { entries: [], corruptedCount: 0 }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { entries: [], corruptedCount: 1 }
    const entries = []
    for (const e of parsed) {
      const { valid } = validateEntry({ ...e, id: e?.id || 'temp', jdText: e?.jdText ?? '' })
      if (valid && e?.jdText != null && typeof e.jdText === 'string') {
        entries.push(e)
      } else {
        corruptedCount++
      }
    }
    return { entries, corruptedCount }
  } catch (e) {
    return { entries: [], corruptedCount: 1 }
  }
}

export function getById(id) {
  const { entries } = getAll()
  return entries.find((e) => e.id === id) || null
}

export function updateEntry(id, updates) {
  const { entries } = getAll()
  const idx = entries.findIndex((e) => e.id === id)
  if (idx === -1) return false
  entries[idx] = {
    ...entries[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    return true
  } catch (e) {
    console.warn('localStorage update failed:', e)
    return false
  }
}

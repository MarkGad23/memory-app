import { Profile, LearningEntry } from "./types"

// ── Profiles ──────────────────────────────────────────────────────────────────

export function getProfiles(): Profile[] {
  if (typeof window === "undefined") return []
  try { return JSON.parse(localStorage.getItem("memory_profiles") || "[]") } catch { return [] }
}

export function saveProfiles(profiles: Profile[]): void {
  localStorage.setItem("memory_profiles", JSON.stringify(profiles))
}

export function addProfile(profile: Profile): void {
  saveProfiles([...getProfiles(), profile])
}

export function getCurrentProfileId(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("memory_current")
}

export function setCurrentProfileId(id: string): void {
  localStorage.setItem("memory_current", id)
}

export function deleteProfile(id: string): void {
  saveProfiles(getProfiles().filter((p) => p.id !== id))
  deleteEntries(id)
  if (getCurrentProfileId() === id) localStorage.removeItem("memory_current")
}

// ── Entries ───────────────────────────────────────────────────────────────────

function entriesKey(profileId: string) {
  return `memory_entries_${profileId}`
}

export function getEntries(profileId: string): LearningEntry[] {
  if (typeof window === "undefined") return []
  try { return JSON.parse(localStorage.getItem(entriesKey(profileId)) || "[]") } catch { return [] }
}

function saveEntries(profileId: string, entries: LearningEntry[]): void {
  localStorage.setItem(entriesKey(profileId), JSON.stringify(entries))
}

export function addEntry(profileId: string, entry: LearningEntry): void {
  saveEntries(profileId, [entry, ...getEntries(profileId)])
}

export function updateEntry(profileId: string, updated: LearningEntry): void {
  saveEntries(profileId, getEntries(profileId).map((e) => (e.id === updated.id ? updated : e)))
}

export function deleteEntryById(profileId: string, id: string): void {
  saveEntries(profileId, getEntries(profileId).filter((e) => e.id !== id))
}

function deleteEntries(profileId: string): void {
  localStorage.removeItem(entriesKey(profileId))
}

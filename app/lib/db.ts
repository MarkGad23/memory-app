import { supabase } from "./supabase"
import { LearningEntry, Profile } from "./types"

// ── Profile ───────────────────────────────────────────────────────────────────

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()
  if (!data) return null
  return { id: data.id, name: data.name, emoji: data.emoji, createdAt: data.created_at }
}

export async function createProfile(userId: string, name: string, emoji: string): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id: userId, name, emoji })
    .select()
    .single()
  if (error) throw error
  return { id: data.id, name: data.name, emoji: data.emoji, createdAt: data.created_at }
}

// ── Entries ───────────────────────────────────────────────────────────────────

export async function getEntries(userId: string): Promise<LearningEntry[]> {
  const { data, error } = await supabase
    .from("entries")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    completedReviews: row.completed_reviews ?? [],
  }))
}

export async function addEntry(userId: string, entry: LearningEntry): Promise<void> {
  const { error } = await supabase.from("entries").insert({
    id: entry.id,
    user_id: userId,
    title: entry.title,
    content: entry.content,
    created_at: entry.createdAt,
    completed_reviews: entry.completedReviews,
  })
  if (error) throw error
}

export async function updateEntry(entry: LearningEntry): Promise<void> {
  const { error } = await supabase
    .from("entries")
    .update({ completed_reviews: entry.completedReviews })
    .eq("id", entry.id)
  if (error) throw error
}

export async function deleteEntry(id: string): Promise<void> {
  const { error } = await supabase.from("entries").delete().eq("id", id)
  if (error) throw error
}

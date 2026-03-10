export interface Profile {
  id: string
  name: string
  emoji: string
  createdAt: string
}

export interface LearningEntry {
  id: string
  title: string
  content: string
  createdAt: string
  completedReviews: number[]
}

export const REVIEW_INTERVALS = [3, 10, 14]

export function getDueReviews(entry: LearningEntry): number[] {
  const created = new Date(entry.createdAt)
  const now = new Date()
  const daysSince = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  return REVIEW_INTERVALS.filter(
    (interval) => daysSince >= interval && !entry.completedReviews.includes(interval)
  )
}

export function getNextReview(entry: LearningEntry): { interval: number; daysUntil: number } | null {
  const created = new Date(entry.createdAt)
  const now = new Date()
  const daysSince = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  const pending = REVIEW_INTERVALS.filter((i) => !entry.completedReviews.includes(i))
  if (pending.length === 0) return null
  const next = pending[0]
  return { interval: next, daysUntil: Math.max(0, next - daysSince) }
}

export function isDone(entry: LearningEntry): boolean {
  return REVIEW_INTERVALS.every((i) => entry.completedReviews.includes(i))
}

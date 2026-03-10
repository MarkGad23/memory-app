"use client"

import { useState } from "react"
import { LearningEntry, getDueReviews } from "../lib/types"
import { updateEntry } from "../lib/db"

interface Props {
  entry: LearningEntry
  onReviewed: () => void
}

export default function QuizCard({ entry, onReviewed }: Props) {
  const [revealed, setRevealed] = useState(false)
  const dueIntervals = getDueReviews(entry)
  const currentInterval = dueIntervals[0]

  async function handleMarkReviewed() {
    await updateEntry({
      ...entry,
      completedReviews: [...entry.completedReviews, currentInterval],
    })
    onReviewed()
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-linear-to-br from-amber-50 to-orange-50 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 className="text-base font-bold text-slate-800 leading-snug">{entry.title}</h3>
        <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-400 text-amber-950">
          Day {currentInterval}
        </span>
      </div>

      {!revealed ? (
        <button
          onClick={() => setRevealed(true)}
          className="w-full rounded-xl border-2 border-dashed border-amber-200 py-8 flex flex-col items-center gap-2 text-amber-500 hover:border-amber-400 hover:bg-amber-100/50 transition-all"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <span className="text-sm font-medium">Recall it first, then reveal</span>
        </button>
      ) : (
        <div className="rounded-xl bg-white/70 px-4 py-3 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed mb-4 border border-amber-100">
          {entry.content}
        </div>
      )}

      {revealed && (
        <div className="flex gap-2 mt-1">
          <button
            onClick={handleMarkReviewed}
            className="flex-1 rounded-xl bg-slate-900 text-white text-sm font-semibold py-2.5 hover:bg-slate-700 transition-colors"
          >
            ✓ Got it
          </button>
          <button
            onClick={() => setRevealed(false)}
            className="px-4 rounded-xl bg-white border border-amber-200 text-sm font-medium text-slate-500 hover:bg-amber-50 transition-colors"
          >
            Again
          </button>
        </div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { LearningEntry, isDone, getNextReview, REVIEW_INTERVALS } from "../lib/types"
import { deleteEntry } from "../lib/db"

interface Props {
  entry: LearningEntry
  onDeleted: () => void
}

export default function EntryCard({ entry, onDeleted }: Props) {
  const [expanded, setExpanded] = useState(false)
  const done = isDone(entry)
  const next = getNextReview(entry)
  const created = new Date(entry.createdAt)

  async function handleDelete() {
    if (confirm("Delete this entry?")) {
      await deleteEntry(entry.id)
      onDeleted()
    }
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4 transition-all hover:shadow-md">
      <div className="flex items-start gap-3">
        {/* Progress dots */}
        <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
          {REVIEW_INTERVALS.map((interval, i) => (
            <div key={interval} className="flex flex-col items-center">
              <div className={`w-2.5 h-2.5 rounded-full transition-colors ${entry.completedReviews.includes(interval) ? "bg-indigo-500" : "bg-slate-200"}`} />
              {i < REVIEW_INTERVALS.length - 1 && (
                <div className={`w-0.5 h-3 ${entry.completedReviews.includes(interval) ? "bg-indigo-200" : "bg-slate-100"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-slate-800 leading-snug truncate">{entry.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {created.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                {" · "}
                {done ? (
                  <span className="text-emerald-500 font-medium">Complete</span>
                ) : next ? (
                  next.daysUntil === 0
                    ? <span className="text-amber-500 font-medium">Due today</span>
                    : <span>Next in {next.daysUntil}d</span>
                ) : null}
              </p>
            </div>

            <div className="flex gap-1 shrink-0">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: expanded ? "rotate(180deg)" : undefined, transition: "transform 0.2s" }}>
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </button>
              <button onClick={handleDelete} className="p-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          </div>

          {expanded && (
            <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed animate-fade-up">
              {entry.content}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

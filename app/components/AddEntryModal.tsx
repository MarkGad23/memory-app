"use client"

import { useState } from "react"
import { LearningEntry } from "../lib/types"
import { addEntry } from "../lib/db"

interface Props {
  userId: string
  onClose: () => void
  onAdded: () => void
}

export default function AddEntryModal({ userId, onClose, onAdded }: Props) {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    setLoading(true)
    await addEntry(userId, {
      id: crypto.randomUUID(),
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
      completedReviews: [],
    } satisfies LearningEntry)
    onAdded()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-indigo-950/30 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 animate-fade-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900">What did you learn?</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Topic</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React useEffect cleanup"
              autoFocus
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Explain it in your own words
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write it out like you're teaching someone else..."
              rows={5}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all resize-none"
            />
          </div>

          <div className="flex items-center gap-2 mt-1">
            <div className="flex gap-1 text-xs text-slate-400 flex-1 flex-wrap">
              <span>Reviews at</span>
              {[3, 10, 14].map((d) => (
                <span key={d} className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-500 font-medium">day {d}</span>
              ))}
            </div>
            <button
              type="submit"
              disabled={!title.trim() || !content.trim() || loading}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              {loading ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

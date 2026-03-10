"use client"

import { useState } from "react"
import { createProfile } from "../lib/db"
import { Profile } from "../lib/types"

const EMOJIS = ["🧠", "🌱", "⚡", "🎯", "🔥", "🌊", "✨", "🦋", "🌙", "🎓", "💡", "🚀"]

interface Props {
  userId: string
  onDone: (profile: Profile) => void
}

export default function ProfileSetup({ userId, onDone }: Props) {
  const [name, setName] = useState("")
  const [emoji, setEmoji] = useState("🧠")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    const profile = await createProfile(userId, name.trim(), emoji)
    onDone(profile)
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-200 mb-4">
            <span className="text-3xl">🧠</span>
          </div>
          <h1 className="text-2xl font-bold text-indigo-950">One last step</h1>
          <p className="text-slate-500 mt-1 text-sm">Set up your profile</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Pick an avatar</label>
            <div className="grid grid-cols-6 gap-2">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`text-xl h-10 rounded-xl transition-all ${emoji === e ? "bg-indigo-100 ring-2 ring-indigo-400 scale-110" : "bg-slate-50 hover:bg-indigo-50"}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Your name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex"
              autoFocus
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={!name.trim() || loading}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-200"
          >
            {loading ? "Saving…" : "Get started →"}
          </button>
        </form>
      </div>
    </div>
  )
}

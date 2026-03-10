"use client"

import { useEffect, useState } from "react"
import { User } from "@supabase/supabase-js"
import { supabase } from "./lib/supabase"
import { getProfile, getEntries } from "./lib/db"
import { LearningEntry, Profile, getDueReviews, isDone, REVIEW_INTERVALS } from "./lib/types"
import AuthScreen from "./components/AuthScreen"
import ProfileSetup from "./components/ProfileSetup"
import AddEntryModal from "./components/AddEntryModal"
import QuizCard from "./components/QuizCard"
import EntryCard from "./components/EntryCard"

type AppState = "loading" | "auth" | "setup" | "ready"

export default function Home() {
  const [state, setState] = useState<AppState>("loading")
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [entries, setEntries] = useState<LearningEntry[]>([])
  const [showAdd, setShowAdd] = useState(false)

  async function loadEntries(userId: string) {
    const data = await getEntries(userId)
    setEntries(data)
  }

  useEffect(() => {
    // Check existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        setState("auth")
        return
      }
      setUser(session.user)
      const p = await getProfile(session.user.id)
      if (!p) {
        setState("setup")
      } else {
        setProfile(p)
        await loadEntries(session.user.id)
        setState("ready")
      }
    })

    // Listen for auth changes (e.g. after Google redirect)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        setUser(null)
        setProfile(null)
        setEntries([])
        setState("auth")
        return
      }
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        setUser(session.user)
        const p = await getProfile(session.user.id)
        if (!p) {
          setState("setup")
        } else {
          setProfile(p)
          await loadEntries(session.user.id)
          setState("ready")
        }
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  if (state === "loading") {
    return (
      <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-violet-50 flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center animate-pulse">
          <span className="text-2xl">🧠</span>
        </div>
      </div>
    )
  }

  if (state === "auth") return <AuthScreen />

  if (state === "setup" && user) {
    return (
      <ProfileSetup
        userId={user.id}
        onDone={async (p) => {
          setProfile(p)
          await loadEntries(user.id)
          setState("ready")
        }}
      />
    )
  }

  if (!profile || !user) return null

  const dueEntries = entries.filter((e) => getDueReviews(e).length > 0)
  const completedCount = entries.reduce((acc, e) => acc + e.completedReviews.length, 0)
  const totalPossible = entries.length * REVIEW_INTERVALS.length
  const doneCount = entries.filter(isDone).length

  return (
    <div className="min-h-screen bg-[#f8f7ff]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center text-xl">
              {profile.emoji}
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 leading-none">{profile.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {entries.length} {entries.length === 1 ? "entry" : "entries"}
                {completedCount > 0 && ` · ${completedCount}/${totalPossible} reviews`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSignOut}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              title="Sign out"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {/* Stats */}
        {entries.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-slate-800">{entries.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Saved</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-amber-500">{dueEntries.length}</p>
              <p className="text-xs text-slate-400 mt-0.5">Due now</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-emerald-500">{doneCount}</p>
              <p className="text-xs text-slate-400 mt-0.5">Complete</p>
            </div>
          </div>
        )}

        {/* Due reviews */}
        {dueEntries.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Due for review</h2>
            </div>
            <div className="flex flex-col gap-3">
              {dueEntries.map((entry) => (
                <QuizCard key={entry.id} entry={entry} onReviewed={() => loadEntries(user.id)} />
              ))}
            </div>
          </section>
        )}

        {/* All entries */}
        {entries.length === 0 ? (
          <div className="text-center py-24 animate-fade-up">
            <div className="w-20 h-20 rounded-3xl bg-indigo-100 flex items-center justify-center text-4xl mx-auto mb-5">🧠</div>
            <h3 className="text-lg font-bold text-slate-700">Nothing saved yet</h3>
            <p className="text-slate-400 text-sm mt-1 mb-6">Start by saving something you learned today</p>
            <button
              onClick={() => setShowAdd(true)}
              className="px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
            >
              Add your first entry
            </button>
          </div>
        ) : (
          <section>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">All entries</h2>
            <div className="flex flex-col gap-2">
              {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} onDeleted={() => loadEntries(user.id)} />
              ))}
            </div>
          </section>
        )}
      </main>

      {showAdd && (
        <AddEntryModal
          userId={user.id}
          onClose={() => setShowAdd(false)}
          onAdded={() => loadEntries(user.id)}
        />
      )}
    </div>
  )
}

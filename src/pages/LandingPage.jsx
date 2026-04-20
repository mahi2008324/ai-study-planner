import { Link } from 'react-router-dom'
import { Sparkles, BookOpen, CalendarDays, CheckCircle2, Layers } from 'lucide-react'

const LandingPage = () => (
  <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
    <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-900/20 dark:text-brand-200">
          <Sparkles className="h-4 w-4" />
          Smart study planning for exam-ready learners
        </div>
        <div className="space-y-6">
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
            AI Study Planner & Smart Revision System
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
            Plan study sessions, schedule spaced repetition, track progress and keep notes all in one focused dashboard built for college students and self-learners.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-2xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500"
          >
            Start planning
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            Sign in
          </Link>
        </div>
      </div>

      <div className="rounded-[2rem] border border-slate-200/70 bg-white/90 p-8 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            { icon: BookOpen, label: 'Study plan generator' },
            { icon: CalendarDays, label: 'Revision schedule' },
            { icon: CheckCircle2, label: 'Progress analytics' },
            { icon: Layers, label: 'Notes & flashcards' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="rounded-3xl border border-slate-200/70 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                <Icon className="mb-3 h-6 w-6 text-brand-600 dark:text-brand-300" />
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.label}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  </main>
)

export default LandingPage

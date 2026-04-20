import { useMemo } from 'react'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import { updateDocument } from '../services/firestoreService'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { useUserData } from '../context/UserDataContext'

const RevisionPage = () => {
  const { user } = useAuth()
  const { tasks, loading } = useUserData()

  const todayKey = format(new Date(), 'yyyy-MM-dd')

  const dueReviews = useMemo(
    () => tasks.filter((task) => task.type === 'revision' && task.dueDate <= todayKey && task.status !== 'completed'),
    [tasks, todayKey],
  )

  const upcomingReviews = useMemo(
    () => tasks.filter((task) => task.type === 'revision' && task.dueDate > todayKey).slice(0, 6),
    [tasks, todayKey],
  )

  const weakSubjects = useMemo(() => {
    const missed = tasks.reduce((acc, task) => {
      if (task.type === 'study' && task.status !== 'completed' && task.dueDate < todayKey) {
        acc[task.subject] = (acc[task.subject] || 0) + 1
      }
      return acc
    }, {})
    return Object.entries(missed)
      .map(([subject, count]) => ({ subject, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
  }, [tasks, todayKey])

  const completeRevision = async (task) => {
    try {
      await updateDocument(user.uid, 'tasks', task.id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
      })
      toast.success('Revision completed')
    } catch (error) {
      toast.error('Could not complete item')
    }
  }

  if (loading.tasks && tasks.length === 0) return <Loader />

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5">
              <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Smart revision</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Today's review queue</h1>
            </div>
            <div className="space-y-4">
              {dueReviews.length ? (
                dueReviews.map((task) => (
                  <div key={task.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">{task.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{task.subject} · due {task.dueDate}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => completeRevision(task)}
                        className="rounded-3xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
                      >
                        Mark reviewed
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                  <p className="font-semibold text-slate-950 dark:text-white">No reviews due today</p>
                  <p className="mt-2 text-sm">Stay consistent and continue refining your study plan.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Upcoming review</p>
            <div className="mt-5 space-y-4">
              {upcomingReviews.length ? (
                upcomingReviews.map((task) => (
                  <div key={task.id} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                    <p className="font-semibold text-slate-950 dark:text-white">{task.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Due {task.dueDate}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No revision tasks scheduled yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Weak areas</p>
            <div className="mt-5 space-y-3">
              {weakSubjects.length ? (
                weakSubjects.map((item) => (
                  <div key={item.subject} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                    <p className="font-semibold text-slate-950 dark:text-white">{item.subject}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.count} overdue study items</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">Your study pace is balanced — keep up the momentum.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default RevisionPage

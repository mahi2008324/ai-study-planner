import { useMemo } from 'react'
import { addDays, format } from 'date-fns'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import Loader from '../components/Loader'
import { useUserData } from '../context/UserDataContext'

const formatDate = (dateString) => format(new Date(dateString), 'MMM d')

const getWeekData = (tasks) => {
  const today = new Date()
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(today, -6 + index)
    const dateKey = format(day, 'yyyy-MM-dd')
    const completedCount = tasks.filter(
      (task) => task.status === 'completed' && task.completedAt?.startsWith(dateKey),
    ).length
    return {
      day: format(day, 'EEE'),
      completed: completedCount,
    }
  })
}

const computeStreak = (tasks) => {
  const today = new Date()
  const completedDates = new Set(
    tasks
      .filter((task) => task.status === 'completed' && task.completedAt)
      .map((task) => task.completedAt.split('T')[0]),
  )
  let streak = 0
  for (let index = 0; index < 7; index += 1) {
    const day = format(addDays(today, -index), 'yyyy-MM-dd')
    if (!completedDates.has(day)) break
    streak += 1
  }
  return streak
}

const DashboardPage = () => {
  const { tasks, loading } = useUserData()

  const todayKey = format(new Date(), 'yyyy-MM-dd')

  const todayTasks = useMemo(
    () => tasks.filter((task) => task.dueDate === todayKey && task.status !== 'completed'),
    [tasks, todayKey],
  )

  const overdueTasks = useMemo(
    () => tasks.filter((task) => task.dueDate < todayKey && task.status !== 'completed'),
    [tasks, todayKey],
  )

  const completedTasks = useMemo(() => tasks.filter((task) => task.status === 'completed'), [tasks])

  const subjectProgress = useMemo(() => {
    const subjectMap = tasks.reduce((acc, task) => {
      if (task.type !== 'study') return acc
      const entry = acc[task.subject] || { completed: 0, total: 0 }
      entry.total += 1
      if (task.status === 'completed') entry.completed += 1
      acc[task.subject] = entry
      return acc
    }, {})
    return Object.entries(subjectMap).map(([subject, stats]) => ({
      subject,
      completed: stats.completed,
      total: stats.total,
      progress: stats.total ? Math.round((stats.completed / stats.total) * 100) : 0,
    }))
  }, [tasks])

  const weaknessList = useMemo(() => {
    const subjectMap = tasks.reduce((acc, task) => {
      if (task.status === 'pending' && task.dueDate <= todayKey) {
        acc[task.subject] = (acc[task.subject] || 0) + 1
      }
      return acc
    }, {})

    return Object.entries(subjectMap)
      .map(([subject, count]) => ({ subject, missed: count }))
      .sort((a, b) => b.missed - a.missed)
      .slice(0, 3)
  }, [tasks, todayKey])

  const chartData = useMemo(() => getWeekData(completedTasks), [completedTasks])
  const streak = useMemo(() => computeStreak(tasks), [tasks])

  if (loading.tasks && tasks.length === 0) return <Loader />

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Dashboard</p>
                <h1 className="text-3xl font-semibold text-slate-950 dark:text-white">Study summary</h1>
              </div>
              <p className="rounded-3xl bg-slate-100 px-4 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Streak: <span className="font-semibold text-brand-600 dark:text-brand-300">{streak}</span> days
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <article className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                <p className="text-sm text-slate-500 dark:text-slate-400">Pending tasks</p>
                <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{tasks.filter((task) => task.status !== 'completed').length}</p>
              </article>
              <article className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                <p className="text-sm text-slate-500 dark:text-slate-400">Completed today</p>
                <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{completedTasks.filter((task) => task.completedAt?.startsWith(todayKey)).length}</p>
              </article>
              <article className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                <p className="text-sm text-slate-500 dark:text-slate-400">Revision tasks due</p>
                <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{tasks.filter((task) => task.type === 'revision' && task.status !== 'completed' && task.dueDate <= todayKey).length}</p>
              </article>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Weekly performance</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">Completed tasks over the last 7 days</p>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} />
                    <Bar dataKey="completed" fill="#2563EB" radius={[12, 12, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
                <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Top subjects</p>
                <div className="mt-5 space-y-4">
                  {subjectProgress.slice(0, 4).map((subject) => (
                    <div key={subject.subject} className="space-y-2">
                      <div className="flex items-center justify-between text-sm font-medium text-slate-900 dark:text-slate-100">
                        <span>{subject.subject}</span>
                        <span>{subject.progress}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-full rounded-full bg-brand-500" style={{ width: `${subject.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
                <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Focus areas</p>
                <div className="mt-5 space-y-3">
                  {weaknessList.length ? (
                    weaknessList.map((item) => (
                      <div key={item.subject} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                        <p className="text-sm font-semibold text-slate-950 dark:text-white">{item.subject}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.missed} overdue tasks</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">You are on track. Keep your streak alive.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Today's plan</p>
            <div className="mt-5 space-y-4">
              {todayTasks.length ? (
                todayTasks.map((task) => (
                  <div key={task.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/80">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">{task.title}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{task.subject} · {task.plannedHours} hr</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No tasks due today — review your planner or schedule a refresh session.</p>
              )}
            </div>
          </div>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Revision status</p>
            <p className="mt-4 text-3xl font-semibold text-slate-950 dark:text-white">{tasks.filter((task) => task.type === 'revision' && task.status !== 'completed' && task.dueDate <= todayKey).length}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">review items due today</p>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default DashboardPage

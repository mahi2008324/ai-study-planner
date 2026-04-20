import { useMemo, useState } from 'react'
import { addDays, format, startOfWeek, isSameDay, isToday } from 'date-fns'
import Loader from '../components/Loader'
import { useUserData } from '../context/UserDataContext'

const CalendarPage = () => {
  const { tasks, loading } = useUserData()
  const [currentWeek, setCurrentWeek] = useState(new Date())

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday start
    return Array.from({ length: 7 }, (_, index) => addDays(start, index))
  }, [currentWeek])

  const tasksByDate = useMemo(() => {
    const map = {}
    tasks.forEach((task) => {
      const dateKey = task.dueDate
      if (!map[dateKey]) map[dateKey] = []
      map[dateKey].push(task)
    })
    return map
  }, [tasks])

  const navigateWeek = (direction) => {
    setCurrentWeek((current) => addDays(current, direction * 7))
  }

  if (loading.tasks && tasks.length === 0) return <Loader />

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Calendar view</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Weekly study schedule</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigateWeek(-1)}
              className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Previous
            </button>
            <button
              onClick={() => navigateWeek(1)}
              className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              Next
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd')
            const dayTasks = tasksByDate[dateKey] || []
            const isCurrentDay = isToday(day)

            return (
              <div
                key={dateKey}
                className={`min-h-[200px] rounded-3xl border p-4 transition ${
                  isCurrentDay
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80'
                }`}
              >
                <div className="mb-3">
                  <p className={`text-sm font-semibold ${isCurrentDay ? 'text-brand-700 dark:text-brand-200' : 'text-slate-900 dark:text-white'}`}>
                    {format(day, 'EEE')}
                  </p>
                  <p className={`text-lg font-bold ${isCurrentDay ? 'text-brand-700 dark:text-brand-200' : 'text-slate-700 dark:text-slate-300'}`}>
                    {format(day, 'd')}
                  </p>
                </div>

                <div className="space-y-2">
                  {dayTasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className={`rounded-lg p-2 text-xs ${
                        task.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200'
                          : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <p className="font-medium truncate">{task.title}</p>
                      <p className="text-xs opacity-75">{task.subject}</p>
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">+{dayTasks.length - 3} more</p>
                  )}
                  {!dayTasks.length && (
                    <p className="text-xs text-slate-400 dark:text-slate-500">No tasks</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </main>
  )
}

export default CalendarPage
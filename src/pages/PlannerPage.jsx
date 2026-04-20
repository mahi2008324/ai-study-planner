import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import { createDocument, updateDocument, deleteDocument } from '../services/firestoreService'
import { useStudyPlanner } from '../hooks/useStudyPlanner'
import toast from 'react-hot-toast'
import { useUserData } from '../context/UserDataContext'

const defaultSubject = { id: crypto.randomUUID?.() ?? 'subject-1', name: '', topics: '' }

const PlannerPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { subjects: savedSubjects, loading: dataLoading } = useUserData()
  const [subjects, setSubjects] = useState([defaultSubject])
  const [examDate, setExamDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [hoursPerDay, setHoursPerDay] = useState(3)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (dataLoading.subjects) return
    if (savedSubjects.length > 0) {
      setSubjects(savedSubjects)
      return
    }
    setSubjects([defaultSubject])
  }, [dataLoading.subjects, savedSubjects])

  const { dailyPlan, revisionPlan, summary } = useStudyPlanner({ subjects, examDate, hoursPerDay })

  const onAddSubject = async () => {
    const newSubject = { id: crypto.randomUUID?.() ?? `subject-${Date.now()}`, name: '', topics: '' }
    setSubjects((current) => [...current, newSubject])
    if (user?.uid) {
      try {
        await createDocument(user.uid, 'subjects', newSubject)
      } catch (error) {
        toast.error('Could not save subject')
      }
    }
  }

  const updateSubject = async (id, field, value) => {
    setSubjects((current) => current.map((subject) => (subject.id === id ? { ...subject, [field]: value } : subject)))
    if (user?.uid) {
      try {
        await updateDocument(user.uid, 'subjects', id, { [field]: value })
      } catch (error) {
        toast.error('Could not update subject')
      }
    }
  }

  const removeSubject = async (id) => {
    setSubjects((current) => current.filter((subject) => subject.id !== id))
    if (user?.uid) {
      try {
        await deleteDocument(user.uid, 'subjects', id)
      } catch (error) {
        toast.error('Could not delete subject')
      }
    }
  }

  const canSubmit = subjects.some((subject) => subject.name.trim() && subject.topics.trim())

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!user?.uid) {
      navigate('/login')
      return
    }
    if (!canSubmit) {
      toast.error('Add at least one subject with topics to generate a plan.')
      return
    }

    setLoading(true)
    try {
      const tasks = []
      dailyPlan.forEach((day) => {
        day.tasks.forEach((task) => tasks.push({ ...task, dueDate: day.date, type: 'study', status: 'pending' }))
      })
      revisionPlan.forEach((task) => tasks.push(task))
      await Promise.all(tasks.map((task) => createDocument(user.uid, 'tasks', task)))
      toast.success('Study plan created. Your tasks are saved.')
      navigate('/tasks')
    } catch (error) {
      toast.error('Could not save tasks. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (dataLoading.subjects && subjects.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="inline-flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white/90 px-6 py-5 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-brand-500"></div>
            <p className="text-sm font-medium">Loading your subjects…</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5">
              <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Study plan</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Generate a personalized schedule</h1>
            </div>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4">
                {subjects.map((subject, index) => (
                  <div key={subject.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="mb-4 flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Subject {index + 1}</p>
                      {subjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSubject(subject.id)}
                          className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-200 dark:bg-rose-900/20 dark:text-rose-200"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Subject name
                      <input
                        type="text"
                        value={subject.name}
                        onChange={(event) => updateSubject(subject.id, 'name', event.target.value)}
                        placeholder="Physics, Biology, Algorithms"
                        className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                    <label className="mt-4 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Topics (comma separated)
                      <textarea
                        value={subject.topics}
                        onChange={(event) => updateSubject(subject.id, 'topics', event.target.value)}
                        rows={3}
                        placeholder="Mechanics, Electricity, Optics"
                        className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                  </div>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Exam date
                  <input
                    type="date"
                    value={examDate}
                    onChange={(event) => setExamDate(event.target.value)}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Hours per day
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={hoursPerDay}
                    onChange={(event) => setHoursPerDay(Number(event.target.value))}
                    className="mt-2 w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={onAddSubject}
                    className="inline-flex w-full items-center justify-center rounded-3xl border border-brand-500 bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-100 dark:border-brand-300 dark:bg-brand-900/20 dark:text-brand-200"
                  >
                    Add subject
                  </button>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating plan…' : 'Create study plan'}
              </button>
            </form>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Plan summary</p>
            <div className="mt-5 space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3 dark:bg-slate-900/80">
                <span>Total topics</span>
                <span>{summary.totalTopics}</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3 dark:bg-slate-900/80">
                <span>Total study hours</span>
                <span>{summary.totalStudyHours}</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3 dark:bg-slate-900/80">
                <span>Study window</span>
                <span>{summary.totalDays} days</span>
              </div>
              <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3 dark:bg-slate-900/80">
                <span>Daily budget</span>
                <span>{summary.dailyBudget} hrs/day</span>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Preview</p>
            <div className="mt-5 space-y-4">
              {dailyPlan.slice(0, 5).map((day) => (
                <div key={day.date} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{day.date}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{day.tasks.length} topics scheduled</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default PlannerPage

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import { createDocument, deleteDocument, updateDocument } from '../services/firestoreService'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { useUserData } from '../context/UserDataContext'

const initialTask = { subject: '', topic: '', dueDate: format(new Date(), 'yyyy-MM-dd'), plannedHours: 1 }

const TasksPage = () => {
  const { user } = useAuth()
  const { tasks, loading } = useUserData()
  const [form, setForm] = useState(initialTask)
  const [creating, setCreating] = useState(false)

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const activeTasks = useMemo(() => tasks.filter((task) => task.status !== 'completed'), [tasks])
  const completedTasks = useMemo(() => tasks.filter((task) => task.status === 'completed'), [tasks])

  const toggleTaskStatus = async (task) => {
    try {
      await updateDocument(user.uid, 'tasks', task.id, {
        status: task.status === 'completed' ? 'pending' : 'completed',
        completedAt: task.status === 'completed' ? null : new Date().toISOString(),
      })
      toast.success('Task updated')
    } catch (error) {
      toast.error('Unable to update task')
    }
  }

  const removeTask = async (taskId) => {
    try {
      await deleteDocument(user.uid, 'tasks', taskId)
      toast.success('Task removed')
    } catch (error) {
      toast.error('Unable to delete')
    }
  }

  const createTask = async (event) => {
    event.preventDefault()
    setCreating(true)
    try {
      await createDocument(user.uid, 'tasks', {
        ...form,
        title: form.topic,
        subject: form.subject || 'General',
        type: 'study',
        status: 'pending',
      })
      setForm(initialTask)
      toast.success('Task added')
    } catch (error) {
      toast.error('Could not add task')
    } finally {
      setCreating(false)
    }
  }

  if (loading.tasks && tasks.length === 0) return <Loader />

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5">
              <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Task manager</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Track, edit, and complete tasks</h1>
            </div>
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={createTask}>
              <input
                required
                value={form.topic}
                onChange={handleChange('topic')}
                placeholder="Task title"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                value={form.subject}
                onChange={handleChange('subject')}
                placeholder="Subject"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="date"
                value={form.dueDate}
                onChange={handleChange('dueDate')}
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={form.plannedHours}
                onChange={handleChange('plannedHours')}
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={creating}
                className="col-span-full inline-flex w-full items-center justify-center rounded-3xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? 'Saving task…' : 'Add new task'}
              </button>
            </form>
          </div>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Your tasks</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">Pending items</h2>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{activeTasks.length} open</p>
            </div>
            <div className="space-y-4">
              {activeTasks.length ? (
                activeTasks.map((task) => (
                  <div key={task.id} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">{task.title}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{task.subject} · due {task.dueDate}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task)}
                          className="rounded-3xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-500"
                        >
                          Mark complete
                        </button>
                        <button
                          type="button"
                          onClick={() => removeTask(task.id)}
                          className="rounded-3xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No active tasks yet. Add a new study item to get started.</p>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Completed</p>
            <div className="mt-5 space-y-3">
              {completedTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">{task.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{task.subject}</p>
                </div>
              ))}
              {!completedTasks.length && <p className="text-sm text-slate-500 dark:text-slate-400">Complete tasks will appear here.</p>}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default TasksPage

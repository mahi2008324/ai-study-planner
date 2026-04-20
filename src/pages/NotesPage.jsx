import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createDocument, deleteDocument } from '../services/firestoreService'
import toast from 'react-hot-toast'
import Loader from '../components/Loader'
import { useUserData } from '../context/UserDataContext'

const NotesPage = () => {
  const { user } = useAuth()
  const { notes, flashcards, loading, startNotesSubscription, startFlashcardsSubscription } = useUserData()
  const [noteForm, setNoteForm] = useState({ title: '', subject: '', content: '' })
  const [flashcardForm, setFlashcardForm] = useState({ front: '', back: '', topic: '' })

  useEffect(() => {
    if (!user?.uid) return
    startNotesSubscription()
    startFlashcardsSubscription()
  }, [user, startNotesSubscription, startFlashcardsSubscription])

  const createNote = async (event) => {
    event.preventDefault()
    try {
      await createDocument(user.uid, 'notes', noteForm)
      setNoteForm({ title: '', subject: '', content: '' })
      toast.success('Note saved')
    } catch (error) {
      toast.error('Unable to save note')
    }
  }

  const createFlashcard = async (event) => {
    event.preventDefault()
    try {
      await createDocument(user.uid, 'flashcards', flashcardForm)
      setFlashcardForm({ front: '', back: '', topic: '' })
      toast.success('Flashcard created')
    } catch (error) {
      toast.error('Unable to save flashcard')
    }
  }

  const removeDocument = async (collectionName, id) => {
    try {
      await deleteDocument(user.uid, collectionName, id)
      toast.success('Removed successfully')
    } catch (error) {
      toast.error('Could not remove item')
    }
  }

  if ((loading.notes || loading.flashcards) && notes.length === 0 && flashcards.length === 0) return <Loader />

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.9fr]">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5">
              <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Notes</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">Capture ideas & recall concepts</h1>
            </div>
            <form className="grid gap-4" onSubmit={createNote}>
              <input
                required
                value={noteForm.title}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Note title"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                value={noteForm.subject}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, subject: event.target.value }))}
                placeholder="Subject"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <textarea
                required
                rows={4}
                value={noteForm.content}
                onChange={(event) => setNoteForm((prev) => ({ ...prev, content: event.target.value }))}
                placeholder="Your key points and revision notes"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button className="inline-flex w-full items-center justify-center rounded-3xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-500">
                Save note
              </button>
            </form>
          </div>

          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mb-5">
              <p className="text-sm uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Flashcards</p>
              <h2 className="mt-3 text-xl font-semibold text-slate-950 dark:text-white">Create quick memory cards</h2>
            </div>
            <form className="grid gap-4" onSubmit={createFlashcard}>
              <input
                required
                value={flashcardForm.topic}
                onChange={(event) => setFlashcardForm((prev) => ({ ...prev, topic: event.target.value }))}
                placeholder="Topic"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                required
                value={flashcardForm.front}
                onChange={(event) => setFlashcardForm((prev) => ({ ...prev, front: event.target.value }))}
                placeholder="Question / cue"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <textarea
                required
                rows={3}
                value={flashcardForm.back}
                onChange={(event) => setFlashcardForm((prev) => ({ ...prev, back: event.target.value }))}
                placeholder="Answer / explanation"
                className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button className="inline-flex w-full items-center justify-center rounded-3xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-500">
                Save flashcard
              </button>
            </form>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Recent notes</p>
            <div className="mt-5 space-y-4">
              {notes.length ? (
                notes.map((note) => (
                  <div key={note.id} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">{note.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{note.subject || 'General'}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDocument('notes', note.id)}
                        className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{note.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No notes yet. Save study highlights for fast review.</p>
              )}
            </div>
          </div>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">Flashcards</p>
            <div className="mt-5 space-y-4">
              {flashcards.length ? (
                flashcards.slice(0, 4).map((card) => (
                  <div key={card.id} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900/80">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">{card.front}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{card.topic || 'General'}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{card.back}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">Add flashcards for fast memory retrieval.</p>
              )}
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}

export default NotesPage

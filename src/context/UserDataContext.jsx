import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'
import { subscribeToCollection } from '../services/firestoreService'

const UserDataContext = createContext(null)

const initialState = {
  tasks: [],
  subjects: [],
  notes: [],
  flashcards: [],
  loading: {
    tasks: true,
    subjects: true,
    notes: false,
    flashcards: false,
  },
}

export function UserDataProvider({ children }) {
  const { user } = useAuth()

  const [tasks, setTasks] = useState(initialState.tasks)
  const [subjects, setSubjects] = useState(initialState.subjects)
  const [notes, setNotes] = useState(initialState.notes)
  const [flashcards, setFlashcards] = useState(initialState.flashcards)
  const [loading, setLoading] = useState(initialState.loading)
  const notesUnsubscribeRef = useRef(null)
  const flashcardsUnsubscribeRef = useRef(null)
  const uidRef = useRef(null)

  // Keep last good data during user changes to avoid navigation "white screen" waits.
  const lastUidRef = useRef(null)

  const startNotesSubscription = useCallback(() => {
    const uid = uidRef.current
    if (!uid) return
    if (notesUnsubscribeRef.current) return
    setLoading((current) => ({ ...current, notes: true }))
    notesUnsubscribeRef.current = subscribeToCollection(
      uid,
      'notes',
      (items) => {
        setNotes(items)
        setLoading((current) => ({ ...current, notes: false }))
      },
      () => {
        setLoading((current) => ({ ...current, notes: false }))
      },
      { limitCount: 200 },
    )
  }, [])

  const startFlashcardsSubscription = useCallback(() => {
    const uid = uidRef.current
    if (!uid) return
    if (flashcardsUnsubscribeRef.current) return
    setLoading((current) => ({ ...current, flashcards: true }))
    flashcardsUnsubscribeRef.current = subscribeToCollection(
      uid,
      'flashcards',
      (items) => {
        setFlashcards(items)
        setLoading((current) => ({ ...current, flashcards: false }))
      },
      () => {
        setLoading((current) => ({ ...current, flashcards: false }))
      },
      { limitCount: 200 },
    )
  }, [])

  useEffect(() => {
    const uid = user?.uid || null
    uidRef.current = uid

    if (!uid) {
      lastUidRef.current = null
      setTasks([])
      setSubjects([])
      setNotes([])
      setFlashcards([])
      setLoading(initialState.loading)
      try {
        notesUnsubscribeRef.current?.()
      } catch {
        // ignore
      }
      try {
        flashcardsUnsubscribeRef.current?.()
      } catch {
        // ignore
      }
      notesUnsubscribeRef.current = null
      flashcardsUnsubscribeRef.current = null
      return undefined
    }

    // When switching accounts, reset quickly to avoid showing wrong user's data.
    if (lastUidRef.current && lastUidRef.current !== uid) {
      setTasks([])
      setSubjects([])
      setNotes([])
      setFlashcards([])
      try {
        notesUnsubscribeRef.current?.()
      } catch {
        // ignore
      }
      try {
        flashcardsUnsubscribeRef.current?.()
      } catch {
        // ignore
      }
      notesUnsubscribeRef.current = null
      flashcardsUnsubscribeRef.current = null
    }
    lastUidRef.current = uid

    setLoading((current) => ({ ...current, tasks: true, subjects: true }))

    const unsubscribers = []

    // If Firestore is slow/offline, avoid infinite spinner.
    const timeoutId = setTimeout(() => {
      setLoading((current) => ({ ...current, tasks: false, subjects: false }))
      toast.error('Data is taking too long to load. Check your internet or Firebase rules.')
    }, 15000)

    unsubscribers.push(
      subscribeToCollection(
        uid,
        'tasks',
        (items) => {
          setTasks(items)
          setLoading((current) => ({ ...current, tasks: false }))
          clearTimeout(timeoutId)
        },
        () => {
          setLoading((current) => ({ ...current, tasks: false }))
          toast.error('Unable to load tasks. Please check your Firebase connection.')
          clearTimeout(timeoutId)
        },
      ),
    )

    unsubscribers.push(
      subscribeToCollection(
        uid,
        'subjects',
        (items) => {
          setSubjects(items)
          setLoading((current) => ({ ...current, subjects: false }))
          clearTimeout(timeoutId)
        },
        () => {
          setLoading((current) => ({ ...current, subjects: false }))
          toast.error('Unable to load subjects. Please check your Firebase connection.')
          clearTimeout(timeoutId)
        },
      ),
    )

    return () => {
      clearTimeout(timeoutId)
      unsubscribers.forEach((unsubscribe) => {
        try {
          unsubscribe?.()
        } catch {
          // ignore
        }
      })
    }
  }, [user])

  const value = useMemo(
    () => ({
      tasks,
      subjects,
      notes,
      flashcards,
      loading,
      startNotesSubscription,
      startFlashcardsSubscription,
    }),
    [tasks, subjects, notes, flashcards, loading, startNotesSubscription, startFlashcardsSubscription],
  )

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData() {
  const ctx = useContext(UserDataContext)
  if (!ctx) {
    throw new Error('useUserData must be used within a UserDataProvider')
  }
  return ctx
}


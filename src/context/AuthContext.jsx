import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { auth, firebaseReady } from '../services/firebaseConfig'

const AuthContext = createContext({})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false)
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const signup = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      toast.success('Welcome! Your account is ready.')
      return credential.user
    } catch (error) {
      toast.error(error.message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true)
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password)
      toast.success('Logged in successfully')
      return credential.user
    } catch (error) {
      toast.error(error.message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setLoading(true)
    try {
      await signOut(auth)
      toast.success('Logged out')
    } catch (error) {
      toast.error(error.message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const resetPassword = useCallback(async (email) => {
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      toast.success('Password reset email sent')
    } catch (error) {
      toast.error(error.message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, resetPassword, firebaseReady }),
    [user, loading, login, signup, logout, resetPassword, firebaseReady],
  )

  if (!firebaseReady) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="mx-auto max-w-3xl rounded-3xl border border-red-200 bg-red-50 p-10 text-center shadow-xl shadow-red-200/20 dark:border-red-800/50 dark:bg-red-950/80">
          <h1 className="text-3xl font-semibold text-red-700 dark:text-red-200">Firebase not configured</h1>
          <p className="mt-4 text-base leading-7 text-slate-700 dark:text-slate-300">
            The app needs Firebase configuration to run. Create a <code className="rounded-md bg-slate-200 px-1 py-0.5 text-sm dark:bg-slate-800">.env</code> file from <code className="rounded-md bg-slate-200 px-1 py-0.5 text-sm dark:bg-slate-800">.env.example</code> and add your Firebase values.
          </p>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            Then restart the dev server with <span className="font-semibold">npm run dev</span>.
          </p>
        </div>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

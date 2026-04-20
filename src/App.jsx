import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { UserDataProvider } from './context/UserDataContext'
import ProtectedRoute from './components/ProtectedRoute'
import TopNav from './components/TopNav'
import Loader from './components/Loader'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const PlannerPage = lazy(() => import('./pages/PlannerPage'))
const TasksPage = lazy(() => import('./pages/TasksPage'))
const CalendarPage = lazy(() => import('./pages/CalendarPage'))
const NotesPage = lazy(() => import('./pages/NotesPage'))
const RevisionPage = lazy(() => import('./pages/RevisionPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function AppContent() {
  const { user } = useAuth()

  // Preload dashboard for authenticated users
  useEffect(() => {
    if (user) {
      import('./pages/DashboardPage')
    }
  }, [user])

  return (
    <BrowserRouter>
      <UserDataProvider>
        <TopNav />
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/planner" element={<PlannerPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/revision" element={<RevisionPage />} />
            </Route>
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate replace to="/404" />} />
          </Routes>
        </Suspense>
      </UserDataProvider>
    </BrowserRouter>
  )
}

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Toaster position="top-right" />
        <AppContent />
      </div>
    </AuthProvider>
  )
}

export default App

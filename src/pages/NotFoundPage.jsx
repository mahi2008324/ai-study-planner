import { Link } from 'react-router-dom'

const NotFoundPage = () => (
  <main className="mx-auto flex min-h-[80vh] flex-col items-center justify-center px-4 py-10 text-center sm:px-6 lg:px-8">
    <div className="space-y-6 rounded-[2rem] border border-slate-200/80 bg-white p-10 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950/90">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">Page missing</p>
      <h1 className="text-4xl font-semibold text-slate-950 dark:text-white">404 — Not found</h1>
      <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">
        The page you are looking for can’t be reached. Return to your dashboard and keep your study goals moving.
      </p>
      <Link
        to="/dashboard"
        className="inline-flex rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Go back home
      </Link>
    </div>
  </main>
)

export default NotFoundPage

const Loader = () => (
  <div className="flex min-h-[60vh] items-center justify-center px-4 py-8 text-slate-700 dark:text-slate-200">
    <div className="inline-flex flex-col items-center gap-3 rounded-3xl border border-slate-200 bg-white/90 px-6 py-5 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-brand-500"></div>
      <p className="text-sm font-medium">Loading your study hub…</p>
    </div>
  </div>
)

export default Loader

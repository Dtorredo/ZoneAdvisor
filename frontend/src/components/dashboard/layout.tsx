import type { ReactNode } from 'react'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-lg">
              ZA
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">ZoningAdvisor</h1>
              <p className="text-xs text-slate-500">Building Code Compliance</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-600">Expert System Analysis</p>
            <p className="text-xs text-slate-400">Nairobi Building Code 2024</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </div>
    </main>
  )
}

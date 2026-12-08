import { useEffect, useState } from "react"
import { DatabaseZap } from "lucide-react"
import { isLoading as mockIsLoading } from "../mockData"

export function useMockLoading(dependency = "initial") {
  const [loading, setLoading] = useState(mockIsLoading)

  useEffect(() => {
    if (!mockIsLoading) {
      setLoading(false)
      return
    }

    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 650)
    return () => window.clearTimeout(timer)
  }, [dependency])

  return loading
}

function Skeleton({ className }: { className: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-slate-700/70 ${className}`} />
  )
}

export function LoadingState({ cards = 5 }: { cards?: number }) {
  return (
    <div className="space-y-6" role="status" aria-label="Загрузка данных">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {Array.from({ length: cards }, (_, index) => (
          <div key={index} className="metric-card h-32">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-5 h-8 w-24" />
            <Skeleton className="mt-4 h-3 w-16" />
          </div>
        ))}
      </div>
      <div className="panel p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-4 w-44" />
            <Skeleton className="mt-3 h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
        <div className="mt-8 flex h-64 items-end gap-2 overflow-hidden">
          {Array.from({ length: 24 }, (_, index) => {
            const heights = ["h-16", "h-24", "h-32", "h-40", "h-48", "h-56"]
            return (
              <Skeleton
                key={index}
                className={`min-w-2 flex-1 ${heights[index % heights.length]}`}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function EmptyState() {
  return (
    <div className="panel flex min-h-80 flex-col items-center justify-center px-6 py-16 text-center">
      <div className="grid size-14 place-items-center rounded-2xl border border-slate-700 bg-slate-800 text-slate-500">
        <DatabaseZap size={25} strokeWidth={1.7} />
      </div>
      <p className="mt-5 text-base font-semibold text-slate-200">
        Нет данных за выбранный период
      </p>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        Выберите другой период или дождитесь поступления новых метрик.
      </p>
    </div>
  )
}

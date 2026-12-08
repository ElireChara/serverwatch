import { Activity, FlaskConical, LayoutDashboard, Server } from "lucide-react"
import type { Route } from "../hooks/useHashRoute"
import { HOST } from "../mockData"

interface TopbarProps {
  route: Route
  onNavigate: (route: Route) => void
  doneCount: number
  total: number
}

export default function Topbar({
  route,
  onNavigate,
  doneCount,
  total,
}: TopbarProps) {
  const section = route.name === "monitor" ? "monitor" : "labs"
  const percent = total ? Math.round((doneCount / total) * 100) : 0

  const tabs = [
    {
      id: "monitor" as const,
      label: "Мониторинг",
      icon: LayoutDashboard,
      target: { name: "monitor", mode: "live" } as Route,
    },
    {
      id: "labs" as const,
      label: "Лабораторные",
      icon: FlaskConical,
      target: { name: "labs" } as Route,
    },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ name: "monitor", mode: "live" })}
          className="flex items-center gap-3 text-left"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40">
            <Activity size={22} strokeWidth={2.3} />
          </span>
          <span>
            <span className="block text-base font-semibold tracking-tight text-slate-100">
              ServerWatch
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
              Cloud labs console
            </span>
          </span>
        </button>

        <nav
          className="order-3 flex w-full items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/70 p-1 sm:order-none sm:ml-2 sm:w-auto"
          aria-label="Разделы"
        >
          {tabs.map((tab) => {
            const active = section === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.target)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-500/10 text-indigo-300"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Icon size={15} />
                {tab.label}
                {tab.id === "labs" && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? "bg-indigo-500/15 text-indigo-200"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {doneCount}/{total}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <div className="hidden text-right md:block">
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Прогресс курса
            </div>
            <div className="font-mono text-xs text-slate-300">
              {percent}% · {doneCount} из {total}
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">
            <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
            <Server size={13} className="text-slate-500" />
            <span className="font-mono">{HOST.hostname}</span>
          </div>
        </div>
      </div>
    </header>
  )
}

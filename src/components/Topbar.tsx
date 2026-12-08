import { Activity, Server } from "lucide-react"
import { HOST } from "../mockData"

export default function Topbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40">
            <Activity size={22} strokeWidth={2.3} />
          </span>
          <span>
            <span className="block text-base font-semibold tracking-tight text-slate-100">
              ServerWatch
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
              Operations console
            </span>
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200">
          <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
          <Server size={13} className="text-slate-500" />
          <span className="font-mono">{HOST.hostname}</span>
          <span className="hidden text-slate-500 md:inline">({HOST.os})</span>
        </div>
      </div>
    </header>
  )
}

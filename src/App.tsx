import { useState } from "react"
import MonitorView from "./components/MonitorView"
import Topbar from "./components/Topbar"
import type { ViewMode } from "./hooks/useHashRoute"

export default function App() {
  const [mode, setMode] = useState<ViewMode>("live")

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Topbar />

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div key={mode} className="view-fade">
          <MonitorView mode={mode} onModeChange={setMode} />
        </div>
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-600">
          <span>ServerWatch · панель мониторинга сервера</span>
          <span className="font-mono">srv-1 · Ubuntu 24.04</span>
        </div>
      </footer>
    </div>
  )
}

import { useEffect, useState } from "react"
import DiskView from "./components/DiskView"
import MonitorView from "./components/MonitorView"
import Topbar, { type Page } from "./components/Topbar"
import type { ViewMode } from "./hooks/useHashRoute"

function pageFromHash(): Page {
  return window.location.hash === "#disk" ? "disk" : "monitor"
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [mode, setMode] = useState<ViewMode>("live")

  useEffect(() => {
    const onChange = () => setPage(pageFromHash())
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  const changePage = (next: Page) => {
    setPage(next)
    window.location.hash = next === "disk" ? "#disk" : ""
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Topbar page={page} onPage={changePage} />

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div key={page} className="view-fade">
          {page === "monitor" && (
            <MonitorView mode={mode} onModeChange={setMode} />
          )}
          {page === "disk" && <DiskView />}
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

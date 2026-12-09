import { useEffect, useState } from "react"
import DiskView from "./components/DiskView"
import DropboxView from "./components/DropboxView"
import MonitorView from "./components/MonitorView"
import Topbar, { type Page } from "./components/Topbar"
import type { ViewMode } from "./hooks/useHashRoute"

function pageFromHash(): Page {
  const hash = window.location.hash.replace(/^#\/?/, "")
  if (hash === "dropbox") return "dropbox"
  if (hash === "disk") return "disk"
  return "monitor"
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
    window.location.hash = next === "monitor" ? "" : `#${next}`
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Topbar page={page} onPage={changePage} />

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div key={page} className="view-fade">
          {page === "monitor" && (
            <MonitorView mode={mode} onModeChange={setMode} />
          )}
          {page === "dropbox" && <DropboxView />}
          {page === "disk" && <DiskView />}
        </div>
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-600">
          <span>ServerWatch · лабораторный проект по курсу «Облачные технологии»</span>
          <span className="font-mono">srv-1 · Ubuntu 24.04</span>
        </div>
      </footer>
    </div>
  )
}

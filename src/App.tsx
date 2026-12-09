import { useEffect, useState } from "react"
import DiskView from "./components/DiskView"
import DropboxView from "./components/DropboxView"
import MonitorView from "./components/MonitorView"
import Topbar, { type Page } from "./components/Topbar"
import WorkView from "./components/WorkView"
import WorksView from "./components/WorksView"
import type { ViewMode } from "./hooks/useHashRoute"
import { works } from "./data/works.generated"

interface Route {
  page: Page
  workId: string | null
}

function routeFromHash(): Route {
  const hash = window.location.hash.replace(/^#\/?/, "")
  const [head, tail] = hash.split("/")
  if (head === "labs") {
    return { page: "labs", workId: tail ? decodeURIComponent(tail) : null }
  }
  if (head === "dropbox" || head === "disk" || head === "monitor") {
    return { page: head, workId: null }
  }
  return { page: "monitor", workId: null }
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash)
  const [mode, setMode] = useState<ViewMode>("live")

  useEffect(() => {
    const onChange = () => setRoute(routeFromHash())
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  const go = (page: Page, workId: string | null = null) => {
    setRoute({ page, workId })
    if (page === "monitor") {
      window.location.hash = ""
    } else if (page === "labs") {
      window.location.hash = workId ? `#labs/${encodeURIComponent(workId)}` : "#labs"
    } else {
      window.location.hash = `#${page}`
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Topbar page={route.page} onPage={(page) => go(page)} />

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div key={route.page + (route.workId ?? "")} className="view-fade">
          {route.page === "monitor" && (
            <MonitorView mode={mode} onModeChange={setMode} />
          )}
          {route.page === "dropbox" && <DropboxView />}
          {route.page === "disk" && <DiskView />}
          {route.page === "labs" &&
            (route.workId ? (
              <WorkView
                workId={route.workId}
                onBack={() => go("labs")}
              />
            ) : (
              <WorksView onOpen={(id) => go("labs", id)} />
            ))}
        </div>
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-600">
          <span>ServerWatch · лабораторный проект по курсу «Облачные технологии»</span>
          <span className="font-mono">{works.length} работ · {works.reduce((sum, work) => sum + work.files.length, 0)} артефактов</span>
        </div>
      </footer>
    </div>
  )
}

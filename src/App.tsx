import LabDetail from "./components/LabDetail"
import LabsView from "./components/LabsView"
import MonitorView from "./components/MonitorView"
import Topbar from "./components/Topbar"
import { useHashRoute } from "./hooks/useHashRoute"
import { labs } from "./data/labs"
import { doneCount } from "./data/artifacts"

export default function App() {
  const { route, navigate } = useHashRoute()
  const total = labs.length

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Topbar
        route={route}
        onNavigate={navigate}
        doneCount={doneCount}
        total={total}
      />

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        <div key={route.name} className="view-fade">
          {route.name === "monitor" && (
            <MonitorView
              mode={route.mode}
              onModeChange={(mode) => navigate({ name: "monitor", mode })}
            />
          )}
          {route.name === "labs" && (
            <LabsView onOpenLab={(id) => navigate({ name: "lab", id })} />
          )}
          {route.name === "lab" && (
            <LabDetail
              labId={route.id}
              onBack={() => navigate({ name: "labs" })}
              onOpenLab={(id) => navigate({ name: "lab", id })}
            />
          )}
        </div>
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-600">
          <span>
            ServerWatch · лабораторный проект по курсу «Облачные технологии»
          </span>
          <span className="font-mono">
            выполнено {doneCount} из {total} работ
          </span>
        </div>
      </footer>
    </div>
  )
}

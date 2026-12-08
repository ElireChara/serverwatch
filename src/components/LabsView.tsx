import { useMemo, useState } from "react"
import { ArrowRight, CheckCircle2, Circle, Layers, Search, X } from "lucide-react"
import { labs, MODULES, type Lab } from "../data/labs"
import { evidenceFor } from "../data/artifacts"
import { ModuleIcon, ProgressBar } from "./ui"

interface LabsViewProps {
  onOpenLab: (id: string) => void
}

function labDone(lab: Lab) {
  return evidenceFor(lab.id)?.status === "done"
}

function labArtifacts(lab: Lab) {
  return evidenceFor(lab.id)?.artifacts.length ?? 0
}

export default function LabsView({ onOpenLab }: LabsViewProps) {
  const [query, setQuery] = useState("")
  const [moduleFilter, setModuleFilter] = useState<string>("all")

  const normalized = query.trim().toLowerCase()
  const doneTotal = labs.filter(labDone).length
  const artifactTotal = labs.reduce((sum, lab) => sum + labArtifacts(lab), 0)

  const visible = useMemo(() => {
    return labs.filter((lab) => {
      if (moduleFilter !== "all" && lab.module !== moduleFilter) return false
      if (!normalized) return true
      const haystack = [
        lab.title,
        lab.summary,
        lab.code,
        lab.goal,
        lab.tools.join(" "),
        MODULES.find((module) => module.id === lab.module)?.title ?? "",
      ]
        .join(" ")
        .toLowerCase()
      return haystack.includes(normalized)
    })
  }, [moduleFilter, normalized])

  const grouped = useMemo(() => {
    return MODULES.map((module) => ({
      module,
      items: visible.filter((lab) => lab.module === module.id),
    })).filter((group) => group.items.length > 0)
  }, [visible])

  const nextLab = labs.find((lab) => !labDone(lab))
  const percent = labs.length
    ? Math.round((doneTotal / labs.length) * 100)
    : 0

  return (
    <section className="space-y-5">
      <div className="panel relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-indigo-500/10 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Курс «Облачные технологии»</p>
            <h1 className="page-title">Лабораторные работы</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {labs.length} работ, {MODULES.length} модулей. На странице каждой
              работы — только артефакты: реальный вывод команд, файлы и ссылки.
              Методички приложены отдельно.
            </p>
            {nextLab && (
              <button
                type="button"
                onClick={() => onOpenLab(nextLab.id)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-2 text-sm font-medium text-indigo-200 transition hover:border-indigo-400 hover:bg-indigo-500/15"
              >
                Следующая работа: {nextLab.code} · {nextLab.title}
                <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Выполнено
              </span>
              <span className="font-mono text-2xl font-semibold text-slate-100">
                {doneTotal}
                <span className="text-sm text-slate-500">/{labs.length}</span>
              </span>
            </div>
            <ProgressBar value={percent} className="mt-3" />
            <div className="mt-3 flex justify-between text-xs text-slate-500">
              <span>{percent}% работ</span>
              <span>{artifactTotal} артефактов</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск: Docker, MongoDB, команды…"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2.5 pl-9 pr-9 text-sm text-slate-200 placeholder:text-slate-600 focus:border-indigo-500/70"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:text-slate-200"
              aria-label="Очистить поиск"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <FilterChip
            active={moduleFilter === "all"}
            onClick={() => setModuleFilter("all")}
            label="Все"
            count={labs.length}
          />
          {MODULES.map((module) => {
            const list = labs.filter((lab) => lab.module === module.id)
            const done = list.filter(labDone).length
            return (
              <FilterChip
                key={module.id}
                active={moduleFilter === module.id}
                onClick={() => setModuleFilter(module.id)}
                label={module.short}
                count={list.length}
                done={done}
              />
            )
          })}
        </div>
      </div>

      {visible.length === 0 && (
        <div className="panel grid place-items-center gap-2 px-6 py-16 text-center">
          <Search size={22} className="text-slate-600" />
          <p className="text-sm text-slate-400">
            По запросу «{query}» ничего не найдено.
          </p>
        </div>
      )}

      {normalized || moduleFilter !== "all" ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((lab) => (
            <LabCard key={lab.id} lab={lab} onOpen={onOpenLab} />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(({ module, items }) => {
            const done = items.filter(labDone).length
            return (
              <div key={module.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-lg border border-slate-700 bg-slate-900 text-indigo-300">
                      <ModuleIcon id={module.id} size={16} />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        {module.title}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {module.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-500">
                      {done}/{items.length}
                    </span>
                    <div className="hidden w-24 sm:block">
                      <ProgressBar
                        value={
                          items.length ? (done / items.length) * 100 : 0
                        }
                      />
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((lab) => (
                    <LabCard key={lab.id} lab={lab} onOpen={onOpenLab} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

function FilterChip({
  active,
  onClick,
  label,
  count,
  done,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
  done?: number
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "border-indigo-400/60 bg-indigo-500/15 text-indigo-200"
          : "border-slate-700 bg-slate-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200"
      }`}
    >
      {label}
      <span className="font-mono text-[10px] opacity-70">
        {done ? `${done}/${count}` : count}
      </span>
    </button>
  )
}

function LabCard({ lab, onOpen }: { lab: Lab; onOpen: (id: string) => void }) {
  const done = labDone(lab)
  const count = labArtifacts(lab)

  return (
    <button
      type="button"
      onClick={() => onOpen(lab.id)}
      className={`panel group flex h-full flex-col gap-3 p-4 text-left transition hover:border-indigo-500/50 ${
        done ? "border-emerald-700/50" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md border border-slate-700 bg-slate-950/70 px-2 py-0.5 font-mono text-[10.5px] font-medium tracking-wide text-slate-400">
          {lab.code}
        </span>
        {done ? (
          <CheckCircle2 size={16} className="text-emerald-400" />
        ) : (
          <Circle
            size={16}
            className="text-slate-600 group-hover:text-slate-400"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold leading-snug text-slate-100">
          {lab.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {lab.summary}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Layers size={12} />
          {count > 0 ? `${count} артефактов` : "артефактов нет"}
        </span>
        <span className={done ? "text-emerald-400" : ""}>
          {done ? "выполнено" : "не выполнено"}
        </span>
      </div>
    </button>
  )
}

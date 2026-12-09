import { works, moduleTitles } from "../data/works.generated"

interface WorksViewProps {
  onOpen: (id: string) => void
}

export default function WorksView({ onOpen }: WorksViewProps) {
  const modules = Array.from(new Set(works.map((work) => work.module)))
  const totalFiles = works.reduce((sum, work) => sum + work.files.length, 0)

  return (
    <section className="space-y-5">
      <div className="panel relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-indigo-500/10 blur-3xl"
        />
        <div className="relative p-5 sm:p-6">
          <p className="eyebrow">Курс «Облачные технологии»</p>
          <h1 className="page-title">Выполненные работы</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            {works.length} работ и {totalFiles} артефактов: реальный вывод команд,
            файлы и результаты. Каждая работа открывается со всеми своими
            артефактами — от Git и Docker до виртуализации и облачных сервисов.
          </p>
        </div>
      </div>

      <div className="space-y-7">
        {modules.map((module) => {
          const items = works.filter((work) => work.module === module)
          return (
            <div key={module} className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="text-sm font-semibold text-slate-100">
                  {moduleTitles[module] ?? module}
                </h2>
                <span className="font-mono text-xs text-slate-500">
                  {items.length}
                </span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((work) => (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() => onOpen(work.id)}
                    className="panel group flex h-full flex-col gap-2 p-4 text-left transition hover:border-indigo-500/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md border border-slate-700 bg-slate-950/70 px-2 py-0.5 font-mono text-[10.5px] text-slate-400">
                        {work.id}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {work.files.length} артефактов
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold leading-snug text-slate-100">
                      {work.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
                      {work.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

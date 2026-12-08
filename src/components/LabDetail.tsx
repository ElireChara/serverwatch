import { useEffect } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Layers,
} from "lucide-react"
import { labs, labById, MODULES, moduleTitle } from "../data/labs"
import { evidenceFor } from "../data/artifacts"
import ArtifactList from "./ArtifactList"
import DropboxPanel from "./DropboxPanel"
import { ModuleBadge } from "./ui"

interface LabDetailProps {
  labId: string
  onBack: () => void
  onOpenLab: (id: string) => void
}

export default function LabDetail({ labId, onBack, onOpenLab }: LabDetailProps) {
  const lab = labById(labId)
  const evidence = evidenceFor(labId)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" })
  }, [labId])

  if (!lab) {
    return (
      <section className="panel grid place-items-center gap-3 px-6 py-20 text-center">
        <h1 className="text-lg font-semibold text-slate-100">
          Работа не найдена
        </h1>
        <button
          type="button"
          onClick={onBack}
          className="mt-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-200 hover:border-slate-600"
        >
          К списку работ
        </button>
      </section>
    )
  }

  const module = MODULES.find((item) => item.id === lab.module)
  const done = evidence?.status === "done"
  const index = labs.findIndex((item) => item.id === lab.id)
  const prev = index > 0 ? labs[index - 1] : undefined
  const next = index < labs.length - 1 ? labs[index + 1] : undefined

  return (
    <section className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-slate-100"
      >
        <ArrowLeft size={15} />
        Все лабораторные
      </button>

      <div className="panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <ModuleBadge id={lab.module} label={module?.title ?? lab.module} />
          <span className="rounded-md border border-slate-700 bg-slate-950/70 px-2 py-1 font-mono text-[11px] text-slate-400">
            {lab.code}
          </span>
          {done ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/60 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
              <CheckCircle2 size={12} />
              выполнено
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-400">
              <Circle size={12} />
              не выполнено
            </span>
          )}
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">
          {lab.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {evidence?.result ?? "Работа ещё не выполнялась — артефактов пока нет."}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <article className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Layers size={15} className="text-indigo-300" />
                Артефакты
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {evidence?.artifacts.length ?? 0}
              </span>
            </div>
            {lab.id === "saas-dropbox" && (
              <div className="mt-3">
                <DropboxPanel />
              </div>
            )}
            {evidence && evidence.artifacts.length > 0 ? (
              <div className="mt-3">
                <ArtifactList artifacts={evidence.artifacts} />
              </div>
            ) : lab.id === "saas-dropbox" ? null : (
              <p className="mt-3 rounded-lg border border-dashed border-slate-700 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-500">
                Артефактов пока нет. Здесь появятся реальные команды, вывод и
                файлы после выполнения работы.
              </p>
            )}
          </article>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="panel divide-y divide-slate-800 p-0 text-sm">
            <div className="px-5 py-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Модуль
              </div>
              <div className="mt-1 text-xs text-slate-300">
                {moduleTitle(lab.module)}
              </div>
            </div>
            <div className="px-5 py-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Выполнено
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                <CalendarClock size={12} className="text-slate-500" />
                {evidence?.date ?? "—"}
              </div>
            </div>
            <div className="px-5 py-3.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                Среда
              </div>
              <div className="mt-1 text-xs text-slate-300">
                {evidence?.where ?? "—"}
              </div>
            </div>
            {lab.sourceFile && (
              <div className="px-5 py-3.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Методичка
                </div>
                <a
                  href={`${import.meta.env.BASE_URL}${lab.sourceFile}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-2 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                >
                  <BookOpen size={13} />
                  {lab.sourceTitle ?? "Открыть документ"}
                  <ExternalLink size={11} className="opacity-70" />
                </a>
                <a
                  href={`${import.meta.env.BASE_URL}${lab.sourceFile}`}
                  download
                  className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500 hover:text-slate-300"
                >
                  <Download size={12} />
                  Скачать
                </a>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            {prev && (
              <button
                type="button"
                onClick={() => onOpenLab(prev.id)}
                className="flex flex-1 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-slate-600"
                title={prev.title}
              >
                <ArrowLeft size={13} className="shrink-0" />
                <span className="truncate">{prev.code}</span>
              </button>
            )}
            {next && (
              <button
                type="button"
                onClick={() => onOpenLab(next.id)}
                className="flex flex-1 items-center justify-end gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-right text-xs text-slate-300 transition hover:border-slate-600"
                title={next.title}
              >
                <span className="truncate">{next.code}</span>
                <ArrowRight size={13} className="shrink-0" />
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}

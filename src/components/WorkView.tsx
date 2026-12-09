import { ArrowLeft, Layers } from "lucide-react"
import { works, moduleTitles } from "../data/works.generated"
import type { Artifact } from "../data/artifacts"
import ArtifactList from "./ArtifactList"

interface WorkViewProps {
  workId: string
  onBack: () => void
}

const TEXT_EXT = [".txt", ".md", ".json", ".csv"]

export default function WorkView({ workId, onBack }: WorkViewProps) {
  const work = works.find((item) => item.id === workId)

  if (!work) {
    return (
      <section className="panel grid place-items-center gap-3 px-6 py-20 text-center">
        <h1 className="text-lg font-semibold text-slate-100">Работа не найдена</h1>
        <button
          type="button"
          onClick={onBack}
          className="mt-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-200"
        >
          К списку работ
        </button>
      </section>
    )
  }

  const artifacts: Artifact[] = work.files.map((item) => {
    const isText = TEXT_EXT.some((ext) => item.file.toLowerCase().endsWith(ext))
    return {
      kind: isText ? "text" : "file",
      title: item.title,
      src: item.file,
    }
  })

  return (
    <section className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-slate-100"
      >
        <ArrowLeft size={15} />
        Все работы
      </button>

      <div className="panel p-5 sm:p-6">
        <p className="eyebrow">{moduleTitles[work.module] ?? work.module}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-100">
          {work.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">
          {work.summary}
        </p>
      </div>

      <article className="panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Layers size={15} className="text-indigo-300" />
            Артефакты
          </h2>
          <span className="font-mono text-xs text-slate-500">
            {artifacts.length}
          </span>
        </div>
        <div className="mt-3">
          <ArtifactList artifacts={artifacts} />
        </div>
      </article>
    </section>
  )
}

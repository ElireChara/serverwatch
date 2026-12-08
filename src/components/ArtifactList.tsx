import { useState } from "react"
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Link2,
} from "lucide-react"
import type { Artifact } from "../data/artifacts"

function url(src: string) {
  return `${import.meta.env.BASE_URL}${src}`
}

export default function ArtifactList({ artifacts }: { artifacts: Artifact[] }) {
  return (
    <div className="divide-y divide-slate-800 overflow-hidden rounded-lg border border-slate-800">
      {artifacts.map((artifact) => (
        <ArtifactRow key={artifact.src + artifact.title} artifact={artifact} />
      ))}
    </div>
  )
}

function ArtifactRow({ artifact }: { artifact: Artifact }) {
  const [open, setOpen] = useState(false)
  const [content, setContent] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const load = async () => {
    const next = !open
    setOpen(next)
    if (next && content === null) {
      try {
        const response = await fetch(url(artifact.src))
        setContent(await response.text())
      } catch {
        setContent("Не удалось загрузить файл.")
      }
    }
  }

  const copy = async () => {
    if (!content) return
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const icon =
    artifact.kind === "text" ? (
      <FileText size={15} className="text-indigo-300" />
    ) : artifact.kind === "file" ? (
      <Download size={15} className="text-indigo-300" />
    ) : (
      <Link2 size={15} className="text-indigo-300" />
    )

  return (
    <div className="bg-slate-900/40">
      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-md border border-slate-700 bg-slate-950">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm text-slate-200">{artifact.title}</div>
          {artifact.note && (
            <div className="truncate text-[11px] text-slate-500">
              {artifact.note}
            </div>
          )}
        </div>

        {artifact.kind === "text" ? (
          <button
            type="button"
            onClick={load}
            className="flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            {open ? "скрыть" : "показать"}
            <ChevronDown
              size={12}
              className={`transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        ) : (
          <a
            href={artifact.kind === "link" ? artifact.src : url(artifact.src)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 transition hover:border-slate-600 hover:text-white"
          >
            {artifact.kind === "file" ? "скачать" : "открыть"}
            <ExternalLink size={11} />
          </a>
        )}
      </div>

      {open && artifact.kind === "text" && (
        <div className="relative border-t border-slate-800 bg-slate-950">
          <button
            type="button"
            onClick={copy}
            className="absolute right-2 top-2 rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-400 transition hover:text-slate-100"
            aria-label="Скопировать"
          >
            {copied ? (
              <Check size={12} className="text-emerald-400" />
            ) : (
              <Copy size={12} />
            )}
          </button>
          <pre className="max-h-80 overflow-auto px-3 py-2.5 pr-12 font-mono text-[12px] leading-relaxed text-slate-300">
            {content ?? "Загрузка…"}
          </pre>
        </div>
      )}
    </div>
  )
}

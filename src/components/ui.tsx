import { useState } from "react"
import {
  Boxes,
  Check,
  Cloud,
  Copy,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Server,
  TerminalSquare,
} from "lucide-react"
import type { LabModuleId } from "../data/labs"

export function ProgressBar({
  value,
  className = "",
}: {
  value: number
  className?: string
}) {
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-slate-800 ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-indigo-400 transition-[width] duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="group relative mt-2 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
      <pre className="overflow-x-auto px-3 py-2.5 pr-12 font-mono text-[12.5px] leading-relaxed text-slate-300">
        <code>{code}</code>
      </pre>
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-400 transition hover:border-slate-600 hover:text-slate-100"
        aria-label="Скопировать команду"
        title="Скопировать"
      >
        {copied ? (
          <Check size={13} className="text-emerald-400" />
        ) : (
          <Copy size={13} />
        )}
      </button>
    </div>
  )
}

export function ModuleIcon({
  id,
  size = 16,
  className = "",
}: {
  id: LabModuleId
  size?: number
  className?: string
}) {
  const props = { size, className }
  switch (id) {
    case "git":
      return <GitBranch {...props} />
    case "docker":
      return <Boxes {...props} />
    case "orchestration":
      return <Server {...props} />
    case "saas":
      return <Cloud {...props} />
    case "cms":
      return <Globe {...props} />
    case "virt":
      return <Database {...props} />
    case "linux":
      return <TerminalSquare {...props} />
    case "storage":
      return <HardDrive {...props} />
    default:
      return <Boxes {...props} />
  }
}

export function ModuleBadge({
  id,
  label,
}: {
  id: LabModuleId
  label: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300">
      <ModuleIcon id={id} size={12} className="text-indigo-300" />
      {label}
    </span>
  )
}

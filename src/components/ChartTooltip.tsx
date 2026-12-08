import type { TooltipContentProps } from "recharts"

interface ChartTooltipProps extends TooltipContentProps {
  titleFormatter: (label: string | number | undefined) => string
  valueSuffix?: string
}

function formatValue(value: string | number | ReadonlyArray<string | number>) {
  if (Array.isArray(value)) return value.join(" – ")
  return typeof value === "number" ? Number(value.toFixed(1)) : value
}

export default function ChartTooltip({
  active,
  payload,
  label,
  titleFormatter,
  valueSuffix = "%",
}: ChartTooltipProps) {
  if (!active || payload.length === 0) return null

  return (
    <div className="min-w-40 rounded-xl border border-slate-700 bg-slate-950/95 p-3.5 shadow-2xl shadow-slate-950/50 backdrop-blur">
      <p className="mb-3 border-b border-slate-800 pb-2 text-xs font-medium text-slate-300">
        {titleFormatter(label)}
      </p>
      <div className="space-y-2">
        {payload.map((entry, index) => (
          <div
            key={`${String(entry.dataKey)}-${index}`}
            className="flex items-center justify-between gap-6 text-xs"
          >
            <span className="flex items-center gap-2 text-slate-400">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color ?? "#94a3b8" }}
              />
              {String(entry.name ?? entry.dataKey)}
            </span>
            <span className="font-mono font-semibold text-slate-100">
              {entry.value === undefined
                ? "—"
                : `${formatValue(entry.value)}${valueSuffix}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

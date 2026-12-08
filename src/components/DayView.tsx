import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { dayData, type MetricKey, REFERENCE_DATE } from "../mockData"
import ChartTooltip from "./ChartTooltip"
import { EmptyState, LoadingState, useMockLoading } from "./ViewStates"

interface DayViewProps {
  selectedDate: string
  onDateChange: (date: string) => void
}

const metricLabels: Record<MetricKey, string> = {
  cpu: "CPU",
  ram: "RAM",
  disk: "Диск",
  network: "Сеть",
  load: "Load",
}

function shiftDate(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00Z`))
}

function formatTooltipDate(date: string) {
  return new Intl.DateTimeFormat("ru-RU").format(new Date(`${date}T12:00:00Z`))
}

function heatColor(value: number) {
  if (value < 35) return "#22c55e"
  if (value < 55) return "#84cc16"
  if (value < 72) return "#eab308"
  return "#ef4444"
}

export default function DayView({ selectedDate, onDateChange }: DayViewProps) {
  const [metric, setMetric] = useState<MetricKey>("cpu")
  const [overlay, setOverlay] = useState(false)
  const loading = useMockLoading(selectedDate)
  const data = useMemo(() => dayData(selectedDate), [selectedDate])
  const yesterday = useMemo(
    () => dayData(shiftDate(selectedDate, -1)),
    [selectedDate],
  )
  const hourly = data.metrics[metric].map((point, index) => ({
    ...point,
    yesterday: yesterday.metrics[metric][index]?.avg ?? null,
  }))
  const topHours = [...hourly].sort((a, b) => b.max - a.max).slice(0, 3)
  const summary = data.summary
  const isEmpty = hourly.length === 0 || summary === null

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-slate-700 bg-slate-900">
            <button
              aria-label="Предыдущий день"
              onClick={() => onDateChange(shiftDate(selectedDate, -1))}
              className="p-3 text-slate-400 transition hover:text-white"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="min-w-48 border-x border-slate-700 px-4 text-center text-sm font-semibold capitalize text-slate-100">
              {formatDate(selectedDate)}
            </div>
            <button
              aria-label="Следующий день"
              onClick={() => onDateChange(shiftDate(selectedDate, 1))}
              className="p-3 text-slate-400 transition hover:text-white"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <button
            onClick={() => onDateChange(REFERENCE_DATE)}
            className="control-button"
          >
            Сегодня
          </button>
          <button
            onClick={() => onDateChange(shiftDate(REFERENCE_DATE, -1))}
            className="control-button"
          >
            Вчера
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={overlay}
              onChange={(event) => setOverlay(event.target.checked)}
              className="size-4 accent-indigo-500"
            />
            Наложить вчера
          </label>
          <select
            value={metric}
            onChange={(event) => setMetric(event.target.value as MetricKey)}
            className="control-select"
          >
            {Object.entries(metricLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : isEmpty ? (
        <EmptyState />
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5 lg:gap-4">
            {[
              ["Среднее CPU", `${summary.avgCpu}%`, "за день"],
              ["Пик CPU", `${summary.peakCpu}%`, `в ${summary.peakCpuTime}`],
              ["Среднее RAM", `${summary.avgRam}%`, "за день"],
              ["Пик RAM", `${summary.peakRam}%`, `в ${summary.peakRamTime}`],
            ].map(([label, value, note], index) => (
              <div
                key={label}
                className="metric-card card-enter group relative"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-3 font-mono text-2xl font-semibold text-slate-100">
                  {value}
                </p>
                <p className="mt-2 text-xs text-slate-500">{note}</p>
                <span className="metric-update-hint">
                  обновлено 2 сек назад
                </span>
              </div>
            ))}
            <div
              className="metric-card card-enter group relative col-span-2 md:col-span-1"
              style={{ animationDelay: "200ms" }}
            >
              <p className="text-xs font-medium text-slate-500">
                Uptime за день
              </p>
              <p className="mt-3 font-mono text-2xl font-semibold text-slate-100">
                {summary.uptime}%
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{ width: `${summary.uptime}%` }}
                />
              </div>
              <span className="metric-update-hint">обновлено 2 сек назад</span>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="panel min-w-0 p-4 sm:p-6">
              <div className="mb-5">
                <p className="eyebrow">Почасовой профиль</p>
                <h2 className="section-title">
                  {metricLabels[metric]} за сутки
                </h2>
              </div>
              <div className="h-[360px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    key={`${selectedDate}-${metric}-${overlay}`}
                    data={hourly}
                  >
                    <CartesianGrid stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="hour"
                      tickFormatter={(hour) => `${hour}:00`}
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      width={34}
                      fontSize={11}
                    />
                    <Tooltip
                      cursor={{ stroke: "#475569", strokeDasharray: "4 4" }}
                      content={(props) => (
                        <ChartTooltip
                          {...props}
                          titleFormatter={(hour) =>
                            `${formatTooltipDate(selectedDate)} · ${String(hour).padStart(2, "0")}:00`
                          }
                        />
                      )}
                    />
                    <Line
                      type="monotone"
                      dataKey="avg"
                      name="avg"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="max"
                      name="max"
                      stroke="#818cf8"
                      strokeWidth={2}
                      strokeDasharray="6 5"
                      dot={false}
                      opacity={0.7}
                      isAnimationActive={false}
                    />
                    {overlay && (
                      <Line
                        type="monotone"
                        dataKey="yesterday"
                        name="вчера"
                        stroke="#94a3b8"
                        strokeWidth={1.5}
                        strokeDasharray="3 5"
                        dot={false}
                        isAnimationActive={false}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-[10px] uppercase tracking-wider text-slate-600">
                  <span>00:00</span>
                  <span>Тепловая карта по часам</span>
                  <span>23:00</span>
                </div>
                <div className="grid grid-cols-12 gap-1 sm:grid-cols-24">
                  {hourly.map((point) => (
                    <div
                      key={point.hour}
                      className="group relative h-7 rounded-md transition hover:-translate-y-1 hover:ring-2 hover:ring-white/50"
                      style={{ backgroundColor: heatColor(point.avg) }}
                    >
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[10px] text-slate-200 group-hover:block">
                        {point.hour}:00 — {point.avg}% / {point.max}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="panel h-fit p-5">
              <p className="eyebrow">Рейтинг</p>
              <h2 className="section-title">Топ-3 часа</h2>
              <div className="mt-5 overflow-hidden rounded-lg border border-slate-700/80">
                <div className="grid grid-cols-3 bg-slate-900 px-3 py-2 text-[10px] uppercase tracking-wider text-slate-500">
                  <span>Час</span>
                  <span className="text-right">avg</span>
                  <span className="text-right">max</span>
                </div>
                {topHours.map((point, index) => (
                  <div
                    key={point.hour}
                    className="grid grid-cols-3 border-t border-slate-700/70 px-3 py-3 font-mono text-xs text-slate-300"
                  >
                    <span>
                      <span className="mr-2 text-slate-600">{index + 1}</span>
                      {String(point.hour).padStart(2, "0")}:00
                    </span>
                    <span className="text-right">{point.avg}%</span>
                    <span className="text-right text-rose-400">
                      {point.max}%
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </>
      ) : null}
    </section>
  )
}

import { useMemo, useState } from "react"
import { AlertTriangle } from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  anomalies,
  calendarData,
  dayData,
  matrixData,
  REFERENCE_DATE,
} from "../mockData"
import ChartTooltip from "./ChartTooltip"
import { EmptyState, LoadingState, useMockLoading } from "./ViewStates"

interface CalendarViewProps {
  selectedDate: string
  onSelectDate: (date: string) => void
}

function color(value: number) {
  if (value < 35) return "#22c55e"
  if (value < 50) return "#84cc16"
  if (value < 65) return "#eab308"
  if (value < 78) return "#f97316"
  return "#ef4444"
}

function shortDate(value: string) {
  const [, month, day] = value.split("-")
  return `${day}.${month}`
}

function longDate(value: string) {
  return new Intl.DateTimeFormat("ru-RU").format(new Date(`${value}T12:00:00Z`))
}

export default function CalendarView({
  selectedDate,
  onSelectDate,
}: CalendarViewProps) {
  const [period, setPeriod] = useState("30")
  const loading = useMockLoading("calendar")
  const monthDays = useMemo(
    () =>
      Array.from({ length: 31 }, (_, index) => {
        const day = index + 1
        const date = `2026-10-${String(day).padStart(2, "0")}`
        return { date, day, value: dayData(date).summary?.avgCpu ?? null }
      }),
    [],
  )
  const firstOffset = 3
  const rows = [...calendarData].reverse()
  const isEmpty = calendarData.length === 0 || matrixData.length === 0

  return (
    <section className="space-y-6">
      {loading ? (
        <LoadingState cards={3} />
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <div className="panel p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="section-title">Октябрь 2026</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Среднесуточный CPU
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>низкая</span>
                  {[25, 42, 58, 72, 88].map((value) => (
                    <span
                      key={value}
                      className="size-3 rounded-sm"
                      style={{ backgroundColor: color(value) }}
                    />
                  ))}
                  <span>высокая</span>
                </div>
              </div>
              <div className="max-w-md">
                <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[10px] uppercase text-slate-600">
                  {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstOffset }, (_, index) => (
                    <div key={`empty-${index}`} />
                  ))}
                  {monthDays.map((item) => (
                    <button
                      key={item.date}
                      onClick={() => onSelectDate(item.date)}
                      className={`group relative grid aspect-square max-h-12 min-h-8 place-items-center rounded-lg font-mono text-xs font-semibold text-white shadow-inner transition hover:z-10 hover:scale-105 hover:ring-2 hover:ring-white/60 ${
                        item.date === selectedDate
                          ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900"
                          : ""
                      } ${item.date > REFERENCE_DATE ? "opacity-35" : ""}`}
                      style={{
                        backgroundColor:
                          item.value === null ? "#475569" : color(item.value),
                      }}
                    >
                      {item.day}
                      <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[10px] font-medium text-slate-200 shadow-xl group-hover:block">
                        {longDate(item.date)} —{" "}
                        {item.value === null
                          ? "нет данных"
                          : `CPU ${item.value}%`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel p-4 sm:p-6">
              <div className="mb-5">
                <h2 className="section-title">День × час</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Средний CPU за последние 30 дней
                </p>
              </div>
              <div className="overflow-x-auto pb-2">
                <div className="min-w-[720px]">
                  <div className="mb-1 grid grid-cols-[52px_repeat(24,1fr)] gap-1 text-center font-mono text-[9px] text-slate-600">
                    <span />
                    {Array.from({ length: 24 }, (_, hour) => (
                      <span key={hour}>{hour}</span>
                    ))}
                  </div>
                  <div className="space-y-1">
                    {rows.map((day) => (
                      <div
                        key={day.date}
                        className="grid grid-cols-[52px_repeat(24,1fr)] gap-1"
                      >
                        <span className="pr-2 text-right font-mono text-[9px] leading-4 text-slate-500">
                          {shortDate(day.date)}
                        </span>
                        {matrixData
                          .filter((cell) => cell.date === day.date)
                          .map((cell) => (
                            <div
                              key={cell.hour}
                              className="group relative h-4 rounded-[3px] transition hover:z-10 hover:scale-150 hover:ring-1 hover:ring-white"
                              style={{ backgroundColor: color(cell.cpu) }}
                            >
                              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 scale-[0.67] whitespace-nowrap rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-[10px] text-slate-200 shadow-xl group-hover:block">
                                {shortDate(cell.date)},{" "}
                                {String(cell.hour).padStart(2, "0")}:00 —{" "}
                                {cell.cpu}%
                              </span>
                            </div>
                          ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="panel p-4 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="section-title">Тренды</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Средние значения по дням
                  </p>
                </div>
                <div className="segmented">
                  {["30", "90", "365"].map((value) => (
                    <button
                      key={value}
                      onClick={() => setPeriod(value)}
                      className={period === value ? "active" : ""}
                    >
                      {value} дней
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart key={period} data={calendarData}>
                    <CartesianGrid stroke="#1e293b" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={shortDate}
                      minTickGap={24}
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      fontSize={10}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      width={30}
                      fontSize={10}
                    />
                    <Tooltip
                      cursor={{ stroke: "#475569", strokeDasharray: "4 4" }}
                      content={(props) => (
                        <ChartTooltip
                          {...props}
                          titleFormatter={(date) => longDate(String(date))}
                        />
                      )}
                    />
                    <Line
                      dataKey="avgCpu"
                      name="avg CPU"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      dataKey="avgRam"
                      name="avg RAM"
                      stroke="#a855f7"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <aside className="panel h-fit p-5 xl:sticky xl:top-28">
            <p className="eyebrow">События</p>
            <h2 className="section-title">Аномалии</h2>
            <div className="mt-5 space-y-3">
              {anomalies.map((item, index) => (
                <div
                  key={`${item.date}-${item.metric}`}
                  className="card-enter rounded-xl border border-amber-500/15 bg-amber-500/[0.06] p-4 transition hover:border-amber-500/30"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex gap-3">
                    <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-500/10 text-amber-400">
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        {shortDate(item.date)} — {item.metric} &gt;{" "}
                        {item.value > 90 ? "90" : "85"}%
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        {item.from} — {item.to}
                      </p>
                      <p className="mt-2 text-xs text-amber-400/80">
                        Пиковое значение {item.value}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </section>
  )
}

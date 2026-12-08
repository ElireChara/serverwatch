import { useEffect, useMemo, useState } from "react"
import { ArrowDown, ArrowUp } from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { liveChartData, liveMetrics, liveSparkline } from "../mockData"
import ChartTooltip from "./ChartTooltip"
import { EmptyState, LoadingState, useMockLoading } from "./ViewStates"

function Card({
  label,
  index,
  children,
}: {
  label: string
  index: number
  children: React.ReactNode
}) {
  return (
    <div
      className="metric-card card-enter group relative min-w-0"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </div>
      {children}
      <span className="pointer-events-none absolute right-3 top-3 translate-y-1 rounded-md border border-slate-600 bg-slate-950 px-2 py-1 text-[10px] font-medium text-slate-300 opacity-0 shadow-xl transition group-hover:translate-y-0 group-hover:opacity-100">
        обновлено 2 сек назад
      </span>
    </div>
  )
}

export default function LiveView() {
  const [tick, setTick] = useState(0)
  const [numbersUpdating, setNumbersUpdating] = useState(false)
  const [interval, setIntervalValue] = useState("1 час")
  const loading = useMockLoading("live")
  useEffect(() => {
    let settleTimer = 0
    const timer = window.setInterval(() => {
      setNumbersUpdating(true)
      setTick((value) => value + 1)
      settleTimer = window.setTimeout(() => setNumbersUpdating(false), 60)
    }, 5000)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(settleTimer)
    }
  }, [])

  const current =
    liveSparkline[(liveSparkline.length - 1 + tick) % liveSparkline.length]
      ?.cpu ?? 0
  const cpuColor =
    current < 50 ? "#22c55e" : current < 80 ? "#eab308" : "#ef4444"
  const displayedChart = useMemo(() => {
    const count = interval === "5 мин" ? 5 : interval === "15 мин" ? 15 : 60
    return liveChartData.slice(-count)
  }, [interval])
  const isEmpty = liveSparkline.length === 0 || liveChartData.length === 0
  const numberClass = numbersUpdating
    ? "live-number is-updating"
    : "live-number"

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Текущее состояние</p>
        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
          Обновлено только что
        </div>
      </div>

      {loading ? (
        <LoadingState cards={6} />
      ) : isEmpty ? (
        <EmptyState />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            <Card label="CPU" index={0}>
              <div
                className={`${numberClass} font-mono text-3xl font-semibold text-slate-100`}
              >
                {current}%
              </div>
              <div className="mt-3 h-9">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveSparkline}>
                    <Tooltip
                      cursor={false}
                      content={(props) => (
                        <ChartTooltip
                          {...props}
                          titleFormatter={(label) =>
                            `20.10.2026 · ${String(label)}`
                          }
                        />
                      )}
                    />
                    <Line
                      type="monotone"
                      dataKey="cpu"
                      stroke={cpuColor}
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card label="RAM" index={1}>
              <div
                className={`${numberClass} font-mono text-3xl font-semibold text-slate-100`}
              >
                {(liveMetrics.ram + (tick % 3) * 0.2).toFixed(1)}%
              </div>
              <p className="mt-3 text-xs text-slate-500">6.2 / 16 GB</p>
            </Card>
            <Card label="Диск" index={2}>
              <div
                className={`${numberClass} font-mono text-3xl font-semibold text-slate-100`}
              >
                {liveMetrics.disk}%
              </div>
              <p className="mt-3 text-xs text-slate-500">120 / 256 GB</p>
            </Card>
            <Card label="Load average" index={3}>
              <div
                className={`${numberClass} whitespace-nowrap font-mono text-lg font-semibold text-slate-100`}
              >
                {liveMetrics.load.join(" / ")}
              </div>
              <div className="mt-3 grid grid-cols-3 text-[10px] text-slate-500">
                <span>1m</span>
                <span>5m</span>
                <span>15m</span>
              </div>
            </Card>
            <Card label="Network" index={4}>
              <div
                className={`${numberClass} space-y-2 font-mono text-sm font-semibold`}
              >
                <div className="flex items-center gap-2 text-cyan-300">
                  <ArrowDown size={14} />
                  {liveMetrics.netIn} MB/s
                </div>
                <div className="flex items-center gap-2 text-indigo-300">
                  <ArrowUp size={14} />
                  {liveMetrics.netOut} KB/s
                </div>
              </div>
            </Card>
            <Card label="Uptime" index={5}>
              <div
                className={`${numberClass} font-mono text-lg font-semibold text-slate-100`}
              >
                {liveMetrics.uptime}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-400">
                <span className="size-2 rounded-full bg-emerald-400" /> online
              </div>
            </Card>
          </div>

          <div className="panel p-4 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="section-title">Нагрузка за последний час</h2>
                <p className="mt-1 text-sm text-slate-500">
                  CPU и RAM, процент использования
                </p>
              </div>
              <div className="segmented">
                {["5 мин", "15 мин", "1 час"].map((value) => (
                  <button
                    key={value}
                    onClick={() => setIntervalValue(value)}
                    className={interval === value ? "active" : ""}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart key={interval} data={displayedChart}>
                  <CartesianGrid stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="time"
                    stroke="#64748b"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={35}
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
                        titleFormatter={(label) =>
                          `20.10.2026 · ${String(label)}`
                        }
                      />
                    )}
                  />
                  <Line
                    type="monotone"
                    dataKey="cpu"
                    name="CPU"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="ram"
                    name="RAM"
                    stroke="#a855f7"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

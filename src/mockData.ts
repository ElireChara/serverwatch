export const REFERENCE_DATE = "2026-10-20"
export const isLoading = true
export const emptyDates = ["2026-10-02", "2026-10-09"]

export const HOST = {
  id: 1,
  hostname: "srv-1",
  os: "Ubuntu 24.04",
  uptimeSec: 1234567,
}

export const liveMetrics = {
  cpu: 42.8,
  ram: 38.8,
  disk: 46.9,
  load: [0.8, 0.6, 0.5] as [number, number, number],
  netIn: 1.2,
  netOut: 340,
  uptime: "14d 6h 32m",
}

function hash(input: string) {
  let value = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return Math.abs(value)
}

function seeded(key: string, min: number, max: number) {
  return min + ((hash(key) % 1000) / 1000) * (max - min)
}

function toIso(date: Date) {
  return date.toISOString().slice(0, 10)
}

function addDays(date: string, amount: number) {
  const next = new Date(`${date}T12:00:00Z`)
  next.setUTCDate(next.getUTCDate() + amount)
  return toIso(next)
}

export const liveSparkline = Array.from({ length: 30 }, (_, index) => ({
  t: `-${29 - index}m`,
  cpu: Math.round(seeded(`live-${index}`, 28, index > 22 ? 62 : 51)),
}))

export const liveChartData = Array.from({ length: 60 }, (_, index) => {
  const minutes = 59 - index
  const hour = 16 - Math.floor(minutes / 60)
  const minute = (60 - (minutes % 60)) % 60
  return {
    time: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    cpu: Math.round(seeded(`live-cpu-${index}`, 24, 67)),
    ram: Math.round(seeded(`live-ram-${index}`, 48, 65)),
  }
})

export type MetricKey = "cpu" | "ram" | "disk" | "network" | "load"

export interface HourlyPoint {
  hour: number
  avg: number
  max: number
  min: number
}

export interface DaySummary {
  avgCpu: number
  peakCpu: number
  peakCpuTime: string
  avgRam: number
  peakRam: number
  peakRamTime: string
  uptime: number
}

export interface DayResult {
  summary: DaySummary | null
  hourly: HourlyPoint[]
  metrics: Record<MetricKey, HourlyPoint[]>
}

const metricRanges: Record<MetricKey, [number, number]> = {
  cpu: [10, 69],
  ram: [30, 74],
  disk: [44, 51],
  network: [8, 78],
  load: [9, 62],
}

function buildHourly(date: string, metric: MetricKey): HourlyPoint[] {
  return Array.from({ length: 24 }, (_, hour) => {
    const [floor, ceiling] = metricRanges[metric]
    const active = hour >= 8 && hour <= 19
    const nightMax = metric === "disk" ? ceiling : Math.min(ceiling, floor + 18)
    const dayMin = metric === "disk" ? floor : Math.max(floor + 20, 35)
    let avg = seeded(
      `${date}-${metric}-${hour}`,
      active ? dayMin : floor,
      active ? ceiling : nightMax,
    )
    if (metric === "cpu" && hash(`${date}-spike`) % 12 === hour % 12)
      avg = seeded(`${date}-spike-value`, 76, 88)
    const max = Math.min(
      98,
      avg + seeded(`${date}-${metric}-${hour}-max`, 7, 19),
    )
    const min = Math.max(
      1,
      avg - seeded(`${date}-${metric}-${hour}-min`, 4, 13),
    )
    return {
      hour,
      avg: +avg.toFixed(1),
      max: +max.toFixed(1),
      min: +min.toFixed(1),
    }
  })
}

export function dayData(date: string): DayResult {
  if (emptyDates.includes(date)) {
    return {
      summary: null,
      hourly: [],
      metrics: {
        cpu: [],
        ram: [],
        disk: [],
        network: [],
        load: [],
      },
    }
  }

  const metrics = {
    cpu: buildHourly(date, "cpu"),
    ram: buildHourly(date, "ram"),
    disk: buildHourly(date, "disk"),
    network: buildHourly(date, "network"),
    load: buildHourly(date, "load"),
  }
  const average = (points: HourlyPoint[]) =>
    points.reduce((sum, point) => sum + point.avg, 0) / points.length
  const cpuPeak = metrics.cpu.reduce((peak, point) =>
    point.max > peak.max ? point : peak,
  )
  const ramPeak = metrics.ram.reduce((peak, point) =>
    point.max > peak.max ? point : peak,
  )
  return {
    summary: {
      avgCpu: +average(metrics.cpu).toFixed(1),
      peakCpu: cpuPeak.max,
      peakCpuTime: `${String(cpuPeak.hour).padStart(2, "0")}:42`,
      avgRam: +average(metrics.ram).toFixed(1),
      peakRam: ramPeak.max,
      peakRamTime: `${String(ramPeak.hour).padStart(2, "0")}:15`,
      uptime: +(99.55 + seeded(`${date}-uptime`, 0, 0.44)).toFixed(2),
    },
    hourly: metrics.cpu,
    metrics,
  }
}

export const calendarData = Array.from({ length: 30 }, (_, index) => {
  const date = addDays(REFERENCE_DATE, index - 29)
  const summary = dayData(date).summary
  return summary
    ? {
        date,
        avgCpu: summary.avgCpu,
        avgRam: summary.avgRam,
        uptime: summary.uptime,
      }
    : null
}).filter((day): day is NonNullable<typeof day> => day !== null)

export const matrixData = calendarData.flatMap((day) =>
  dayData(day.date).metrics.cpu.map((point) => ({
    date: day.date,
    hour: point.hour,
    cpu: point.avg,
  })),
)

export const anomalies = [
  { date: "2026-10-20", metric: "CPU", value: 94, from: "14:03", to: "14:47" },
  { date: "2026-10-18", metric: "RAM", value: 88, from: "03:10", to: "03:40" },
  { date: "2026-10-14", metric: "CPU", value: 92, from: "16:22", to: "16:38" },
  { date: "2026-10-07", metric: "Load", value: 91, from: "11:08", to: "11:31" },
  { date: "2026-09-28", metric: "RAM", value: 87, from: "20:12", to: "20:50" },
]

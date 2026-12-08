import { useState } from "react"
import CalendarView from "./CalendarView"
import DayView from "./DayView"
import LiveView from "./LiveView"
import type { ViewMode } from "../hooks/useHashRoute"
import { REFERENCE_DATE } from "../mockData"

const modes: Array<{ value: ViewMode; label: string }> = [
  { value: "live", label: "Live" },
  { value: "day", label: "День" },
  { value: "calendar", label: "Календарь" },
]

interface MonitorViewProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
}

export default function MonitorView({
  mode,
  onModeChange,
}: MonitorViewProps) {
  const [selectedDate, setSelectedDate] = useState(REFERENCE_DATE)

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Мониторинг сервера</p>
          <h1 className="page-title">Панель наблюдения</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Метрики узла srv-1: нагрузка, доступность и история за месяц.
          </p>
        </div>
        <div className="segmented" aria-label="Режим просмотра">
          {modes.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onModeChange(item.value)}
              className={mode === item.value ? "active" : ""}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div key={mode} className="view-fade">
        {mode === "live" && <LiveView />}
        {mode === "day" && (
          <DayView
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        )}
        {mode === "calendar" && (
          <CalendarView
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              setSelectedDate(date)
              onModeChange("day")
            }}
          />
        )}
      </div>
    </section>
  )
}

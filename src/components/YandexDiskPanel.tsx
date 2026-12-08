import { useEffect, useMemo, useState } from "react"
import {
  ArrowLeft,
  Download,
  Folder,
  FolderPlus,
  Link2,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react"

interface DiskInfo {
  total_space: number
  used_space: number
  user: { display_name: string; login: string }
}

interface DiskItem {
  name: string
  path: string
  type: "dir" | "file"
  size?: number
  modified?: string
  public_url?: string
}

const TOKEN_KEY = "serverwatch.yandex.token"
const BASE = "https://cloud-api.yandex.net/v1/disk"

function formatBytes(value: number) {
  if (!value) return "0 Б"
  const units = ["Б", "КБ", "МБ", "ГБ", "ТБ"]
  const index = Math.min(units.length - 1, Math.floor(Math.log(value) / Math.log(1024)))
  return `${(value / 1024 ** index).toFixed(1)} ${units[index]}`
}

export default function YandexDiskPanel() {
  const [token, setToken] = useState(
    () => window.localStorage.getItem(TOKEN_KEY) ?? "",
  )
  const [input, setInput] = useState("")
  const [info, setInfo] = useState<DiskInfo | null>(null)
  const [items, setItems] = useState<DiskItem[]>([])
  const [path, setPath] = useState("/")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [status, setStatus] = useState("")

  const headers = (activeToken = token) => ({
    Authorization: `OAuth ${activeToken}`,
  })

  const load = async (folder: string, activeToken = token) => {
    const response = await fetch(
      `${BASE}/resources?path=${encodeURIComponent(folder)}&limit=200&sort=name`,
      { headers: headers(activeToken) },
    )
    if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`)
    const data = (await response.json()) as { _embedded?: { items: DiskItem[] } }
    setItems(data._embedded?.items ?? [])
    setPath(folder)
    setStatus(`${data._embedded?.items.length ?? 0} объектов`)
  }

  const connect = async (value: string) => {
    const clean = value.trim()
    if (!clean) return
    setLoading(true)
    setError("")
    try {
      const response = await fetch(`${BASE}/`, { headers: headers(clean) })
      if (!response.ok) throw new Error(`${response.status}: ${await response.text()}`)
      const disk = (await response.json()) as DiskInfo
      setInfo(disk)
      setToken(clean)
      window.localStorage.setItem(TOKEN_KEY, clean)
      await load("/", clean)
    } catch (exception) {
      setError(`Не удалось подключиться: ${(exception as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token && !info) connect(token).catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const refresh = async () => {
    if (!token) return
    setLoading(true)
    setError("")
    try {
      await load(path)
      const disk = await fetch(`${BASE}/`, { headers: headers() }).then((r) => r.json())
      setInfo(disk as DiskInfo)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const createFolder = async () => {
    if (!token) return
    const name = window.prompt("Имя папки")
    if (!name) return
    setLoading(true)
    setError("")
    try {
      const target = `${path}/${name}`.replace(/\/+/g, "/")
      const response = await fetch(
        `${BASE}/resources?path=${encodeURIComponent(target)}`,
        { method: "PUT", headers: headers() },
      )
      if (!response.ok) throw new Error(await response.text())
      setStatus(`Папка создана: ${name}`)
      await load(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const upload = async (file: File) => {
    if (!token) return
    setLoading(true)
    setError("")
    try {
      const target = `${path}/${file.name}`.replace(/\/+/g, "/")
      const response = await fetch(
        `${BASE}/resources/upload?path=${encodeURIComponent(target)}&overwrite=true`,
        { headers: headers() },
      )
      if (!response.ok) throw new Error(await response.text())
      const data = (await response.json()) as { href: string }
      const put = await fetch(data.href, { method: "PUT", body: file })
      if (!put.ok) throw new Error(`Загрузка: ${put.status}`)
      setStatus(`Загружено: ${file.name}`)
      await load(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const download = async (item: DiskItem) => {
    if (!token) return
    setLoading(true)
    setError("")
    try {
      const response = await fetch(
        `${BASE}/resources/download?path=${encodeURIComponent(item.path)}`,
        { headers: headers() },
      )
      if (!response.ok) throw new Error(await response.text())
      const data = (await response.json()) as { href: string }
      window.open(data.href, "_blank")
      setStatus(`Скачивание: ${item.name}`)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const publish = async (item: DiskItem) => {
    if (!token) return
    setLoading(true)
    setError("")
    try {
      const publishResponse = await fetch(
        `${BASE}/resources/publish?path=${encodeURIComponent(item.path)}`,
        { method: "PUT", headers: headers() },
      )
      if (!publishResponse.ok) throw new Error(await publishResponse.text())
      const metaResponse = await fetch(
        `${BASE}/resources?path=${encodeURIComponent(item.path)}&fields=public_url`,
        { headers: headers() },
      )
      const meta = (await metaResponse.json()) as { public_url?: string }
      if (meta.public_url) {
        await navigator.clipboard.writeText(meta.public_url)
        setStatus(`Ссылка скопирована: ${meta.public_url}`)
      } else {
        setStatus("Опубликовано, но ссылка не вернулась")
      }
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const remove = async (item: DiskItem) => {
    if (!token) return
    if (!window.confirm(`Удалить «${item.name}»?`)) return
    setLoading(true)
    setError("")
    try {
      const response = await fetch(
        `${BASE}/resources?path=${encodeURIComponent(item.path)}&permanently=true`,
        { method: "DELETE", headers: headers() },
      )
      if (!response.ok) throw new Error(await response.text())
      setStatus(`Удалено: ${item.name}`)
      await load(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const quota = useMemo(() => {
    if (!info) return 0
    return info.total_space ? (info.used_space / info.total_space) * 100 : 0
  }, [info])

  if (!info) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-4">
        <p className="text-sm text-slate-300">
          Вставь OAuth-токен Яндекс.Диска, чтобы работать с файлами из дашборда.
          Токен хранится только в этом браузере.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="OAuth-токен (y0__...)"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 placeholder:text-slate-600"
          />
          <button
            type="button"
            onClick={() => connect(input)}
            disabled={loading || !input.trim()}
            className="rounded-lg border border-indigo-500/50 bg-indigo-500/15 px-3 py-2 text-xs font-medium text-indigo-200 disabled:opacity-50"
          >
            {loading ? "Подключаю…" : "Подключить"}
          </button>
        </div>
        {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/50 p-3">
        <div>
          <div className="text-sm font-medium text-slate-100">
            {info.user.display_name}
          </div>
          <div className="text-xs text-slate-500">{info.user.login}</div>
        </div>
        <div className="min-w-40">
          <div className="text-[11px] text-slate-500">
            {formatBytes(info.used_space)} из {formatBytes(info.total_space)}
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-indigo-400" style={{ width: `${quota}%` }} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            window.localStorage.removeItem(TOKEN_KEY)
            setInfo(null)
            setToken("")
            setItems([])
          }}
          className="rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-400 hover:border-slate-600"
        >
          отключить
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => load(path.replace(/\/[^/]*$/, "") || "/")}
          disabled={path === "/"}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 disabled:opacity-40"
        >
          <ArrowLeft size={12} /> вверх
        </button>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300"
        >
          <RefreshCw size={12} /> обновить
        </button>
        <button
          type="button"
          onClick={createFolder}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300"
        >
          <FolderPlus size={12} /> папка
        </button>
        <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300">
          <Upload size={12} /> загрузить
          <input
            type="file"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) upload(file)
              event.target.value = ""
            }}
          />
        </label>
      </div>

      <div className="text-[11px] text-slate-500">
        Путь: <span className="font-mono">{path}</span>
        {loading && <Loader2 size={11} className="ml-2 inline animate-spin" />}
        {status && <span className="ml-2 text-emerald-400">{status}</span>}
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      <div className="divide-y divide-slate-800 overflow-hidden rounded-lg border border-slate-800">
        {items.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-slate-500">
            Папка пуста
          </div>
        )}
        {items.map((item) => (
          <div key={item.path} className="flex items-center gap-2 px-3 py-2">
            {item.type === "dir" ? (
              <Folder size={14} className="text-indigo-300" />
            ) : (
              <Download size={14} className="text-slate-400" />
            )}
            <button
              type="button"
              onClick={() => item.type === "dir" && load(item.path)}
              className="min-w-0 flex-1 truncate text-left text-xs text-slate-200 hover:text-white"
            >
              {item.name}
            </button>
            <span className="hidden shrink-0 font-mono text-[10px] text-slate-500 sm:block">
              {item.type === "file" ? formatBytes(item.size ?? 0) : "папка"}
            </span>
            {item.type === "file" && (
              <>
                <button
                  type="button"
                  onClick={() => download(item)}
                  className="rounded p-1 text-slate-400 hover:text-white"
                  title="Скачать"
                >
                  <Download size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => publish(item)}
                  className="rounded p-1 text-slate-400 hover:text-white"
                  title="Публичная ссылка"
                >
                  <Link2 size={12} />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => remove(item)}
              className="rounded p-1 text-slate-500 hover:text-rose-400"
              title="Удалить"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

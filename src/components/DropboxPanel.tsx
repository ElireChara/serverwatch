import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  Download,
  Folder,
  FolderPlus,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from "lucide-react"

interface DropboxAccount {
  name: { display_name: string }
  email: string
  account_type: string
}

interface SpaceUsage {
  used: number
  allocation: { allocated?: number; get_individual?: { allocated: number } }
}

interface Entry {
  ".tag": "file" | "folder" | "deleted"
  name: string
  path_display?: string
  path_lower?: string
  size?: number
  server_modified?: string
}

interface ListResult {
  entries: Entry[]
  cursor: string
  has_more: boolean
}

const TOKEN_KEY = "serverwatch.dropbox.token"

async function call<T>(token: string, endpoint: string, body?: unknown): Promise<T> {
  const response = await fetch(`https://api.dropboxapi.com/2/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? "null" : JSON.stringify(body),
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`${response.status}: ${text.slice(0, 300)}`)
  }
  return (await response.json()) as T
}

function formatBytes(value: number) {
  if (!value) return "0 Б"
  const units = ["Б", "КБ", "МБ", "ГБ", "ТБ"]
  const index = Math.min(units.length - 1, Math.floor(Math.log(value) / Math.log(1024)))
  return `${(value / 1024 ** index).toFixed(1)} ${units[index]}`
}

function allocated(space: SpaceUsage) {
  return space.allocation.allocated ?? space.allocation.get_individual?.allocated ?? 0
}

export default function DropboxPanel() {
  const [token, setToken] = useState(
    () => window.localStorage.getItem(TOKEN_KEY) ?? "",
  )
  const [input, setInput] = useState("")
  const [account, setAccount] = useState<DropboxAccount | null>(null)
  const [space, setSpace] = useState<SpaceUsage | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [path, setPath] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)

  const connect = async (value: string) => {
    const clean = value.trim()
    if (!clean) return
    setLoading(true)
    setError("")
    setStatus("")
    try {
      const me = await call<DropboxAccount>(clean, "users/get_current_account")
      const usage = await call<SpaceUsage>(clean, "users/get_space_usage")
      setAccount(me)
      setSpace(usage)
      setToken(clean)
      window.localStorage.setItem(TOKEN_KEY, clean)
      await listFolder("", clean)
    } catch (exception) {
      setError(
        `Не удалось подключиться: ${(exception as Error).message}. Проверь токен и права приложения.`,
      )
    } finally {
      setLoading(false)
    }
  }

  const listFolder = async (folder: string, activeToken = token) => {
    const result = await call<ListResult>(activeToken, "files/list_folder", {
      path: folder,
      limit: 200,
    })
    setEntries(result.entries)
    setPath(folder)
    setStatus(`${result.entries.length} объектов`)
  }

  const refresh = async () => {
    if (!token) return
    setLoading(true)
    setError("")
    try {
      await listFolder(path)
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
      const response = await fetch("https://content.dropboxapi.com/2/files/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Dropbox-API-Arg": JSON.stringify({
            path: target,
            mode: "overwrite",
            autorename: true,
            mute: false,
          }),
          "Content-Type": "application/octet-stream",
        },
        body: file,
      })
      if (!response.ok) throw new Error(await response.text())
      setStatus(`Загружено: ${file.name}`)
      await listFolder(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const download = async (entry: Entry) => {
    if (!token || !entry.path_lower) return
    setLoading(true)
    setError("")
    try {
      const response = await fetch(
        "https://content.dropboxapi.com/2/files/download",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Dropbox-API-Arg": JSON.stringify({ path: entry.path_lower }),
          },
        },
      )
      if (!response.ok) throw new Error(await response.text())
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = entry.name
      link.click()
      URL.revokeObjectURL(url)
      setStatus(`Скачано: ${entry.name}`)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const remove = async (entry: Entry) => {
    if (!token || !entry.path_lower) return
    if (!window.confirm(`Удалить «${entry.name}»?`)) return
    setLoading(true)
    setError("")
    try {
      await call(token, "files/delete_v2", { path: entry.path_lower })
      setStatus(`Удалено: ${entry.name}`)
      await listFolder(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const share = async (entry: Entry) => {
    if (!token || !entry.path_lower) return
    setLoading(true)
    setError("")
    try {
      const result = await call<{ url: string }>(
        token,
        "sharing/create_shared_link_with_settings",
        { path: entry.path_lower },
      )
      await navigator.clipboard.writeText(result.url)
      setStatus(`Ссылка скопирована: ${result.url}`)
    } catch (exception) {
      setError(
        `Ссылка не создана: ${(exception as Error).message}. Если ссылка уже есть — используй sharing/list_shared_links.`,
      )
    } finally {
      setLoading(false)
    }
  }

  const createFolder = async () => {
    if (!token) return
    const name = window.prompt("Имя новой папки")
    if (!name) return
    setLoading(true)
    setError("")
    try {
      await call(token, "files/create_folder_v2", {
        path: `${path}/${name}`.replace(/\/+/g, "/"),
      })
      setStatus(`Папка создана: ${name}`)
      await listFolder(path)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const runSearch = async () => {
    if (!token || !search.trim()) return
    setLoading(true)
    setError("")
    try {
      const result = await call<{ matches: Array<{ metadata: { metadata: Entry } }> }>(
        token,
        "files/search_v2",
        { query: search.trim(), options: { max_results: 50 } },
      )
      setEntries(result.matches.map((item) => item.metadata.metadata))
      setStatus(`Найдено: ${result.matches.length}`)
    } catch (exception) {
      setError((exception as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token && !account) {
      connect(token).catch(() => undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const quotaPercent = useMemo(() => {
    if (!space) return 0
    const total = allocated(space)
    return total ? Math.min(100, (space.used / total) * 100) : 0
  }, [space])

  if (!account) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-4">
        <p className="text-sm text-slate-300">
          Вставь токен Dropbox, чтобы работать с хранилищем прямо из дашборда.
          Токен хранится только в этом браузере.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Access token из Dropbox App Console"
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
            {account.name.display_name}
          </div>
          <div className="text-xs text-slate-500">{account.email}</div>
        </div>
        {space && (
          <div className="min-w-40">
            <div className="text-[11px] text-slate-500">
              {formatBytes(space.used)} из {formatBytes(allocated(space))}
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-indigo-400"
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            window.localStorage.removeItem(TOKEN_KEY)
            setAccount(null)
            setToken("")
            setEntries([])
          }}
          className="rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-400 hover:border-slate-600"
        >
          отключить
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => (path ? listFolder(path.replace(/\/[^/]*$/, "")) : undefined)}
          disabled={!path}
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
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300"
        >
          <Upload size={12} /> загрузить
        </button>
        <input
          ref={fileInput}
          type="file"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) upload(file)
            event.target.value = ""
          }}
        />
        <div className="ml-auto flex items-center gap-1">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && runSearch()}
            placeholder="поиск"
            className="w-32 rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200"
          />
          <button
            type="button"
            onClick={runSearch}
            className="rounded-md border border-slate-700 p-1 text-slate-300"
          >
            <Search size={12} />
          </button>
        </div>
      </div>

      <div className="text-[11px] text-slate-500">
        Путь: <span className="font-mono">{path || "/"}</span>
        {loading && <Loader2 size={11} className="ml-2 inline animate-spin" />}
        {status && <span className="ml-2 text-emerald-400">{status}</span>}
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      <div className="divide-y divide-slate-800 overflow-hidden rounded-lg border border-slate-800">
        {entries.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-slate-500">
            Папка пуста
          </div>
        )}
        {entries.map((entry) => (
          <div
            key={entry.path_lower ?? entry.name}
            className="flex items-center gap-2 px-3 py-2"
          >
            {entry[".tag"] === "folder" ? (
              <Folder size={14} className="text-indigo-300" />
            ) : (
              <Download size={14} className="text-slate-400" />
            )}
            <button
              type="button"
              onClick={() =>
                entry[".tag"] === "folder" && listFolder(entry.path_lower ?? "")
              }
              className="min-w-0 flex-1 truncate text-left text-xs text-slate-200 hover:text-white"
            >
              {entry.name}
            </button>
            <span className="hidden shrink-0 font-mono text-[10px] text-slate-500 sm:block">
              {entry[".tag"] === "file" ? formatBytes(entry.size ?? 0) : "папка"}
            </span>
            {entry[".tag"] === "file" && (
              <>
                <button
                  type="button"
                  onClick={() => download(entry)}
                  className="rounded p-1 text-slate-400 hover:text-white"
                  title="Скачать"
                >
                  <Download size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => share(entry)}
                  className="rounded p-1 text-slate-400 hover:text-white"
                  title="Ссылка"
                >
                  <Link2 size={12} />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => remove(entry)}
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

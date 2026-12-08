import { useEffect, useState } from "react"

export type ViewMode = "live" | "day" | "calendar"

export type Route =
  | { name: "monitor"; mode: ViewMode }
  | { name: "labs" }
  | { name: "lab"; id: string }

const MODES: ViewMode[] = ["live", "day", "calendar"]

function parse(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "")
  const [head, tail] = clean.split("/")
  if (head === "labs") {
    return tail ? { name: "lab", id: decodeURIComponent(tail) } : { name: "labs" }
  }
  if (head === "monitor") {
    const mode = MODES.includes(tail as ViewMode) ? (tail as ViewMode) : "live"
    return { name: "monitor", mode }
  }
  return { name: "monitor", mode: "live" }
}

export function routeToHash(route: Route): string {
  if (route.name === "labs") return "#/labs"
  if (route.name === "lab") return `#/labs/${encodeURIComponent(route.id)}`
  return `#/monitor/${route.mode}`
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() =>
    parse(window.location.hash),
  )

  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash))
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  const navigate = (next: Route) => {
    const hash = routeToHash(next)
    if (window.location.hash === hash) {
      setRoute(next)
      return
    }
    window.location.hash = hash
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return { route, navigate }
}

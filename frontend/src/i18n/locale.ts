import vietnamese from "./vi.json"

const storageKey = "smart-heritage.console-locale"
const locale =
  globalThis.localStorage?.getItem(storageKey) === "vi" ? "vi" : "en"
const messages: Record<string, string> = vietnamese
export const formatLocale = locale === "vi" ? "vi-VN" : "en-GB"
if (typeof document !== "undefined") document.documentElement.lang = locale

export function t(message: string, ...values: unknown[]): string {
  const template = locale === "vi" ? (messages[message] ?? message) : message
  return template.replace(/\{(\d+)\}/g, (_, index) =>
    String(values[Number(index)]),
  )
}

export function supportedConsoleLocale(code: string) {
  const base = code.toLowerCase().split(/[-_]/)[0]
  return base === "vi" || base === "en" ? base : undefined
}

export function syncConsoleLocale(code: string) {
  const next = supportedConsoleLocale(code) ?? "en"
  if (next !== locale) {
    localStorage.setItem(storageKey, next)
    // Route metadata, form schemas and navigation labels are initialized on import.
    window.location.reload()
  }
}

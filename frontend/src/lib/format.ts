import { API_BASE_URL, ApiError } from '../services/api'

/** Human-readable file size, e.g. "2.4 MB". */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB'] as const
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  const formatted = value >= 100 ? value.toFixed(0) : value.toFixed(1)
  return `${formatted} ${units[unitIndex]}`
}

/** Formats a latitude/longitude value, or "-" when it is missing/null. */
export function formatCoordinate(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '-'
  return value.toFixed(5)
}

/** Turns any thrown error into a message suitable for a toast. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return `Backend not reachable. Make sure the API server is running at ${API_BASE_URL}.`
    }
    return error.message || fallback
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

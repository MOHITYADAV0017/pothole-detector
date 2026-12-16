import type { Pothole, Severity } from '../services/api'

/** Geographic centre of India — the base view when there is nothing to fit. */
export const INDIA_CENTER: [number, number] = [22.3511, 78.6677]
export const INDIA_ZOOM = 5

/** A pothole that is guaranteed to have usable coordinates. */
export interface MappedPothole extends Pothole {
  /** Stable React / Leaflet key (ids may repeat across stored runs). */
  key: string
  lat: number
  lon: number
}

/** A request from the side panel to fly the map to one pothole and open it. */
export interface MapFocusRequest {
  key: string
  lat: number
  lon: number
  nonce: number
}

export interface PotholeExtraField {
  label: string
  value: string
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function isValidLatLon(lat: number, lon: number): boolean {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
}

/**
 * Keeps only potholes with finite, in-range latitude/longitude. Everything
 * else is ignored by the map (but stays available elsewhere in the app).
 */
export function toMappedPotholes(potholes: readonly Pothole[]): MappedPothole[] {
  const mapped: MappedPothole[] = []

  potholes.forEach((pothole, index) => {
    const lat = toFiniteNumber(pothole.lat)
    const lon = toFiniteNumber(pothole.lon)
    if (lat === null || lon === null || !isValidLatLon(lat, lon)) return

    mapped.push({
      ...pothole,
      lat,
      lon,
      key: `${String(pothole.id)}-${index}`,
    })
  })

  return mapped
}

const SEVERITY_RANK: Record<Severity, number> = { Low: 0, Medium: 1, High: 2 }

/** Heatmap intensity for a severity: Low 1 · Medium 2 · High 3. */
export function severityWeight(severity: Severity): number {
  return SEVERITY_RANK[severity] + 1
}

/** Highest severity in a group — used to colour marker clusters. */
export function worstSeverity(severities: readonly Severity[]): Severity {
  let worst: Severity = 'Low'
  for (const severity of severities) {
    if (SEVERITY_RANK[severity] > SEVERITY_RANK[worst]) worst = severity
  }
  return worst
}

function pickField(
  pothole: Pothole,
  keys: readonly string[],
): { key: string; value: unknown } | null {
  for (const key of keys) {
    const value = pothole[key]
    if (value !== null && value !== undefined && value !== '') return { key, value }
  }
  return null
}

function formatScalar(value: unknown): string | null {
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed || null
  }
  return null
}

function formatDate(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    // Seconds vs milliseconds since epoch.
    const date = new Date(value > 1e12 ? value : value * 1000)
    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  }

  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = new Date(trimmed)
    if (!Number.isNaN(parsed.getTime()) && /\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return parsed.toLocaleDateString(undefined, { dateStyle: 'medium' })
    }
    return trimmed
  }

  return formatScalar(value)
}

/**
 * Optional measurements/metadata surfaced in the map popup when the backend
 * provides them (`depth_cm` is the field produced by the current pipeline).
 */
export function getPotholeExtras(pothole: Pothole): PotholeExtraField[] {
  const extras: PotholeExtraField[] = []

  const depth = pickField(pothole, ['depth_cm', 'depth'])
  if (depth) {
    const value = formatScalar(depth.value)
    if (value) extras.push({ label: 'Depth', value: depth.key.endsWith('_cm') ? `${value} cm` : value })
  }

  const width = pickField(pothole, ['width_cm', 'width'])
  if (width) {
    const value = formatScalar(width.value)
    if (value) extras.push({ label: 'Width', value: width.key.endsWith('_cm') ? `${value} cm` : value })
  }

  const date = pickField(pothole, ['date', 'detected_at', 'timestamp', 'created_at'])
  if (date) {
    const value = formatDate(date.value)
    if (value) extras.push({ label: 'Detected', value })
  }

  return extras
}

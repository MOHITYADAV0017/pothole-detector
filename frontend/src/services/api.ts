/**
 * RoadSense AI — API layer.
 * Every network call to the backend lives here. UI code must import these
 * functions instead of calling `fetch` directly.
 */

export const API_BASE_URL: string = (
  (import.meta.env.VITE_API_URL as string | undefined) ??
  (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '/api')
).replace(/\/+$/, '')

export type Severity = 'Low' | 'Medium' | 'High'

export const SEVERITIES: readonly Severity[] = ['Low', 'Medium', 'High']

/**
 * A single pothole. Only `id` and `severity` are guaranteed; video results may
 * include `lat` / `lon` (which can be null), and anything else is optional.
 */
export interface Pothole {
  id: number | string
  severity: Severity
  lat?: number | null
  lon?: number | null
  depth_cm?: number | null
  [key: string]: unknown
}

export interface DetectImageResponse {
  annotated_image: string | null
  count: number
  potholes: Pothole[]
}

export interface DetectVideoResponse {
  count: number
  potholes: Pothole[]
}

export interface SeverityCounts {
  Low: number
  Medium: number
  High: number
}

export interface Analytics {
  total: number
  severity_counts: SeverityCounts
  avg_depth_cm: number | null
  estimated_cost_inr: number | null
}

export interface PriorityPothole extends Pothole {
  priority_score: number | null
  cost_inr: number | null
}

/** Error thrown for non-2xx responses or network failures. */
export class ApiError extends Error {
  readonly status: number
  readonly detail: string

  constructor(message: string, status = 0, detail = message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

/* -------------------------------------------------------------------------- */
/* Normalisers — defensive parsing so missing/extra fields never crash the UI */
/* -------------------------------------------------------------------------- */

type Json = Record<string, unknown>

function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function toSeverity(value: unknown): Severity {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === 'low') return 'Low'
    if (normalized === 'medium') return 'Medium'
    if (normalized === 'high') return 'High'
  }
  return 'Low'
}

export function normalizePothole(raw: unknown, fallbackId: number | string = 0): Pothole {
  const source = isRecord(raw) ? raw : {}
  const { id, severity, lat, lon, depth_cm, ...rest } = source

  const normalized: Pothole = {
    ...rest,
    id: typeof id === 'number' || typeof id === 'string' ? id : fallbackId,
    severity: toSeverity(severity),
  }

  if ('lat' in source) normalized.lat = toNumberOrNull(lat)
  if ('lon' in source) normalized.lon = toNumberOrNull(lon)
  if ('depth_cm' in source) normalized.depth_cm = toNumberOrNull(depth_cm)

  return normalized
}

function normalizePotholes(raw: unknown): Pothole[] {
  if (!Array.isArray(raw)) return []
  return raw.map((item, index) => normalizePothole(item, index + 1))
}

/* -------------------------------------------------------------------------- */
/* Core request helper                                                        */
/* -------------------------------------------------------------------------- */

async function extractErrorDetail(response: Response): Promise<string> {
  try {
    const text = await response.text()
    if (!text) return response.statusText || `Request failed (${response.status})`
    try {
      const parsed: unknown = JSON.parse(text)
      if (isRecord(parsed)) {
        const detail = parsed.detail ?? parsed.message ?? parsed.error
        if (typeof detail === 'string' && detail.trim()) return detail
      }
    } catch {
      // Not JSON — fall through to raw text.
    }
    return text.slice(0, 300)
  } catch {
    return response.statusText || `Request failed (${response.status})`
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init)
  } catch {
    throw new ApiError(
      `Cannot reach the backend at ${API_BASE_URL}. Is the API server running?`,
      0,
      'Network error',
    )
  }

  if (!response.ok) {
    const detail = await extractErrorDetail(response)
    throw new ApiError(detail, response.status, detail)
  }

  return response
}

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  const response = await request(path, init)
  try {
    return (await response.json()) as unknown
  } catch {
    throw new ApiError('The server returned an invalid JSON response.', response.status)
  }
}

/* -------------------------------------------------------------------------- */
/* Endpoints                                                                  */
/* -------------------------------------------------------------------------- */

/** POST /detect/image — multipart field "file". */
export async function detectImage(file: File): Promise<DetectImageResponse> {
  const form = new FormData()
  form.append('file', file)

  const data = await requestJson('/detect/image', { method: 'POST', body: form })
  const body = isRecord(data) ? data : {}
  const potholes = normalizePotholes(body.potholes)

  return {
    annotated_image:
      typeof body.annotated_image === 'string' ? body.annotated_image : null,
    count: toNumberOrNull(body.count) ?? potholes.length,
    potholes,
  }
}

/** POST /detect/video — multipart fields "video" and optional "gps". */
export async function detectVideo(
  video: File,
  gps?: File | null,
): Promise<DetectVideoResponse> {
  const form = new FormData()
  form.append('video', video)
  if (gps) form.append('gps', gps)

  const data = await requestJson('/detect/video', { method: 'POST', body: form })
  const body = isRecord(data) ? data : {}
  const potholes = normalizePotholes(body.potholes)

  return {
    count: toNumberOrNull(body.count) ?? potholes.length,
    potholes,
  }
}

/** GET /potholes — all stored potholes from video detections. */
export async function getPotholes(): Promise<Pothole[]> {
  const data = await requestJson('/potholes')
  return normalizePotholes(data)
}

/** GET /analytics — aggregate stats over stored potholes. */
export async function getAnalytics(): Promise<Analytics> {
  const data = await requestJson('/analytics')
  const body = isRecord(data) ? data : {}
  const rawCounts = isRecord(body.severity_counts) ? body.severity_counts : {}

  const severity_counts: SeverityCounts = {
    Low: toNumberOrNull(rawCounts.Low) ?? 0,
    Medium: toNumberOrNull(rawCounts.Medium) ?? 0,
    High: toNumberOrNull(rawCounts.High) ?? 0,
  }

  const total =
    toNumberOrNull(body.total) ??
    severity_counts.Low + severity_counts.Medium + severity_counts.High

  return {
    total,
    severity_counts,
    avg_depth_cm: toNumberOrNull(body.avg_depth_cm),
    estimated_cost_inr: toNumberOrNull(body.estimated_cost_inr),
  }
}

/** GET /priority — potholes ranked by severity with priority score and cost. */
export async function getPriority(): Promise<PriorityPothole[]> {
  const data = await requestJson('/priority')
  if (!Array.isArray(data)) return []

  return data.map((item, index) => {
    const pothole = normalizePothole(item, index + 1)
    const source = isRecord(item) ? item : {}
    return {
      ...pothole,
      priority_score: toNumberOrNull(source.priority_score),
      cost_inr: toNumberOrNull(source.cost_inr),
    }
  })
}

/**
 * POST /report — returns the generated PDF as a Blob.
 * Rejects with an ApiError (e.g. 400 when there are no potholes yet).
 */
export async function generateReport(): Promise<Blob> {
  const response = await request('/report', { method: 'POST' })

  const blob = await response.blob()
  const contentType = response.headers.get('content-type') ?? ''
  if (!blob.size || (contentType && !contentType.includes('pdf') && !contentType.includes('octet-stream'))) {
    throw new ApiError('The server did not return a PDF report.', response.status)
  }
  return blob
}

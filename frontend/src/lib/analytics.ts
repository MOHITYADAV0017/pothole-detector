import type { PriorityPothole, Severity } from '../services/api'

/* -------------------------------------------------------------------------- */
/* Number & text formatting                                                   */
/* -------------------------------------------------------------------------- */

/** Rounds and formats a number with Indian digit grouping, e.g. 125000 -> "1,25,000". */
export function formatIndianNumber(value: number): string {
  if (!Number.isFinite(value)) return '-'
  return Math.round(value).toLocaleString('en-IN')
}

/** Formats an INR amount with Indian grouping, e.g. "Rs 1,25,000". Missing -> "-". */
export function formatINR(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '-'
  return `Rs ${formatIndianNumber(value)}`
}

/** Count-up formatter for plain counts (no currency prefix). */
export function formatCountNumber(value: number): string {
  if (!Number.isFinite(value)) return '-'
  return Math.max(0, Math.round(value)).toLocaleString('en-IN')
}

/** Count-up formatter for depth in centimetres, e.g. "12.5 cm". */
export function formatDepthNumber(value: number): string {
  if (!Number.isFinite(value)) return '-'
  return `${value.toFixed(1)} cm`
}

/** Count-up formatter for percentages, e.g. "82%". */
export function formatPercentNumber(value: number): string {
  if (!Number.isFinite(value)) return '-'
  return `${Math.round(value)}%`
}

/** Share of a total as a rounded whole percentage (0 when the total is 0). */
export function sharePercent(part: number, total: number): number {
  if (!Number.isFinite(part) || !Number.isFinite(total) || total <= 0) return 0
  return Math.round((part / total) * 100)
}

/** "28.61450, 77.21010" with per-coordinate fallbacks; "-" when both are missing. */
export function formatLatLon(lat: number | null | undefined, lon: number | null | undefined): string {
  const hasLat = typeof lat === 'number' && Number.isFinite(lat)
  const hasLon = typeof lon === 'number' && Number.isFinite(lon)
  if (!hasLat && !hasLon) return '-'
  return `${hasLat ? lat.toFixed(5) : '-'}, ${hasLon ? lon.toFixed(5) : '-'}`
}

/** Clamps a noisy 0–1 metric into range (non-finite values become 0). */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(1, Math.max(0, value))
}

/* -------------------------------------------------------------------------- */
/* Priority worklist model                                                    */
/* -------------------------------------------------------------------------- */

export interface PriorityRow {
  /** Stable React key (id + original rank disambiguates duplicate ids). */
  key: string
  /** 1-based rank in the order returned by GET /priority. */
  rank: number
  id: PriorityPothole['id']
  severity: Severity
  priority_score: number | null
  cost_inr: number | null
  lat: number | null
  lon: number | null
}

function toFiniteNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export function toPriorityRows(items: readonly PriorityPothole[]): PriorityRow[] {
  return items.map((item, index) => ({
    key: `${String(item.id)}-${index + 1}`,
    rank: index + 1,
    id: item.id,
    severity: item.severity,
    priority_score: toFiniteNumberOrNull(item.priority_score),
    cost_inr: toFiniteNumberOrNull(item.cost_inr),
    lat: toFiniteNumberOrNull(item.lat),
    lon: toFiniteNumberOrNull(item.lon),
  }))
}

export type SeverityFilter = 'All' | Severity

export type PrioritySortKey = 'rank' | 'id' | 'severity' | 'priority' | 'cost'

export interface PrioritySortState {
  key: PrioritySortKey
  direction: 'asc' | 'desc'
}

/** Direction applied when a column is first selected (most useful view first). */
export const DEFAULT_SORT_DIRECTION: Record<PrioritySortKey, 'asc' | 'desc'> = {
  rank: 'asc',
  id: 'asc',
  severity: 'asc',
  priority: 'desc',
  cost: 'desc',
}

const SEVERITY_WEIGHT: Record<Severity, number> = { Low: 1, Medium: 2, High: 3 }

export function filterPriorityRows(
  rows: readonly PriorityRow[],
  filter: SeverityFilter,
): PriorityRow[] {
  if (filter === 'All') return [...rows]
  return rows.filter((row) => row.severity === filter)
}

function compareNullableNumbers(
  a: number | null,
  b: number | null,
  direction: 'asc' | 'desc',
): number {
  // Missing values always sink to the bottom, whichever way the column is sorted.
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return (a - b) * (direction === 'asc' ? 1 : -1)
}

function compareIds(a: PriorityPothole['id'], b: PriorityPothole['id']): number {
  const aNumber = typeof a === 'number' && Number.isFinite(a) ? a : Number(a)
  const bNumber = typeof b === 'number' && Number.isFinite(b) ? b : Number(b)
  if (Number.isFinite(aNumber) && Number.isFinite(bNumber) && aNumber !== bNumber) {
    return aNumber - bNumber
  }
  if (Number.isFinite(aNumber) && !Number.isFinite(bNumber)) return -1
  if (!Number.isFinite(aNumber) && Number.isFinite(bNumber)) return 1
  return String(a).localeCompare(String(b), undefined, { numeric: true })
}

/** Returns a new array sorted by `sort`; ties fall back to the original rank. */
export function sortPriorityRows(
  rows: readonly PriorityRow[],
  sort: PrioritySortState,
): PriorityRow[] {
  const factor = sort.direction === 'asc' ? 1 : -1

  const compare = (a: PriorityRow, b: PriorityRow): number => {
    let result = 0
    switch (sort.key) {
      case 'rank':
        result = (a.rank - b.rank) * factor
        break
      case 'id':
        result = compareIds(a.id, b.id) * factor
        break
      case 'severity':
        result = (SEVERITY_WEIGHT[a.severity] - SEVERITY_WEIGHT[b.severity]) * factor
        break
      case 'priority':
        result = compareNullableNumbers(a.priority_score, b.priority_score, sort.direction)
        break
      case 'cost':
        result = compareNullableNumbers(a.cost_inr, b.cost_inr, sort.direction)
        break
    }
    return result !== 0 ? result : a.rank - b.rank
  }

  return [...rows].sort(compare)
}

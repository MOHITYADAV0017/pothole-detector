import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  ListOrdered,
  SearchX,
} from 'lucide-react'
import { useMemo, useState } from 'react'

import {
  DEFAULT_SORT_DIRECTION,
  filterPriorityRows,
  formatCountNumber,
  formatINR,
  formatLatLon,
  sortPriorityRows,
  toPriorityRows,
  type PriorityRow,
  type PrioritySortKey,
  type PrioritySortState,
  type SeverityFilter,
} from '../../lib/analytics'
import { SEVERITIES, type PriorityPothole, type Severity } from '../../services/api'
import SeverityBadge from '../SeverityBadge'

const PAGE_SIZE = 10

const FILTERS: readonly SeverityFilter[] = ['All', ...SEVERITIES]

const SCORE_TEXT: Record<Severity, string> = {
  Low: 'text-sev-low',
  Medium: 'text-sev-medium',
  High: 'text-sev-high',
}

interface Column {
  key: PrioritySortKey | 'coords'
  label: string
  sortable: boolean
  align?: 'right'
}

const COLUMNS: readonly Column[] = [
  { key: 'rank', label: 'Rank', sortable: true },
  { key: 'id', label: 'ID', sortable: true },
  { key: 'severity', label: 'Severity', sortable: true },
  { key: 'priority', label: 'Priority score', sortable: true, align: 'right' },
  { key: 'cost', label: 'Repair cost (INR)', sortable: true, align: 'right' },
  { key: 'coords', label: 'Lat, Lon', sortable: false },
]

function SortIcon({ active, direction }: { active: boolean; direction: 'asc' | 'desc' }) {
  if (!active) {
    return (
      <ChevronsUpDown
        className="size-3.5 text-slate-600 transition-colors group-hover:text-slate-400"
        strokeWidth={2}
        aria-hidden="true"
      />
    )
  }
  const Icon = direction === 'asc' ? ChevronUp : ChevronDown
  return <Icon className="size-3.5 text-accent" strokeWidth={2.2} aria-hidden="true" />
}

function formatScore(score: number | null): string {
  if (score === null || !Number.isFinite(score)) return '-'
  return score.toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

function PriorityRowCells({ row }: { row: PriorityRow }) {
  return (
    <tr className="transition-colors duration-150 hover:bg-white/[0.035]">
      <td className="px-4 py-3.5 align-middle">
        <span className="inline-grid min-w-8 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
          {row.rank}
        </span>
      </td>
      <td className="px-4 py-3.5 align-middle font-display text-[13px] font-semibold text-slate-100 tabular-nums">
        #{row.id}
      </td>
      <td className="px-4 py-3.5 align-middle">
        <SeverityBadge severity={row.severity} />
      </td>
      <td className="px-4 py-3.5 text-right align-middle">
        <span
          className={`inline-flex min-w-9 justify-center font-mono text-[12px] font-semibold tabular-nums ${SCORE_TEXT[row.severity]}`}
        >
          {formatScore(row.priority_score)}
        </span>
      </td>
      <td className="px-4 py-3.5 text-right align-middle font-display text-[13px] font-medium text-slate-200 tabular-nums">
        {formatINR(row.cost_inr)}
      </td>
      <td className="px-4 py-3.5 align-middle font-mono text-[11.5px] whitespace-nowrap text-slate-400 tabular-nums">
        {formatLatLon(row.lat, row.lon)}
      </td>
    </tr>
  )
}

interface PriorityTableProps {
  priority: readonly PriorityPothole[]
}

/** Sortable, filterable and paginated priority worklist from GET /priority. */
export default function PriorityTable({ priority }: PriorityTableProps) {
  const [filter, setFilter] = useState<SeverityFilter>('All')
  const [sort, setSort] = useState<PrioritySortState>({ key: 'rank', direction: 'asc' })
  const [page, setPage] = useState(1)

  const rows = useMemo(() => toPriorityRows(priority), [priority])

  const filterCounts = useMemo(() => {
    const counts: Record<SeverityFilter, number> = { All: rows.length, Low: 0, Medium: 0, High: 0 }
    for (const row of rows) counts[row.severity] += 1
    return counts
  }, [rows])

  const sorted = useMemo(
    () => sortPriorityRows(filterPriorityRows(rows, filter), sort),
    [rows, filter, sort],
  )

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const visible = sorted.slice(start, start + PAGE_SIZE)
  const showingFrom = sorted.length === 0 ? 0 : start + 1
  const showingTo = start + visible.length

  const handleSort = (key: PrioritySortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: DEFAULT_SORT_DIRECTION[key] },
    )
    setPage(1)
  }

  const handleFilter = (next: SeverityFilter) => {
    setFilter(next)
    setPage(1)
  }

  const emptyMessage =
    rows.length === 0
      ? 'No priority rankings are available yet.'
      : filter === 'All'
        ? 'No priority rankings are available yet.'
        : `No ${filter.toLowerCase()} severity potholes in the worklist.`

  return (
    <section
      aria-labelledby="priority-heading"
      className="glass relative overflow-hidden rounded-3xl"
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_26px_-12px_rgba(34,211,238,0.8)]">
            <ListOrdered className="size-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <h2
              id="priority-heading"
              className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]"
            >
              Priority worklist
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Ranked by severity and urgency. Click a column header to sort.
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter priority worklist by severity"
          className="glass-soft inline-flex flex-wrap items-center gap-1 self-start rounded-2xl p-1 sm:rounded-full"
        >
          {FILTERS.map((option) => {
            const active = filter === option
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilter(option)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-display text-[11.5px] font-semibold tracking-tight transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
                  active
                    ? 'border-accent/30 bg-accent/12 text-white shadow-[0_0_22px_-8px_rgba(34,211,238,0.85)]'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {option !== 'All' && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{
                      backgroundColor: active ? '#22D3EE' : 'rgba(148,163,184,0.6)',
                    }}
                  />
                )}
                {option}
                <span className="font-mono text-[10px] font-normal text-slate-500 tabular-nums">
                  {formatCountNumber(filterCounts[option])}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <caption className="sr-only">
            Prioritized potholes with severity, priority score, estimated repair cost and
            coordinates
          </caption>
          <thead className="border-y border-white/[0.06] bg-white/[0.025]">
            <tr>
              {COLUMNS.map((column) => {
                const alignClass = column.align === 'right' ? 'text-right' : 'text-left'
                if (!column.sortable) {
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      className={`px-4 py-3 text-[10.5px] font-semibold tracking-[0.14em] text-slate-500 uppercase ${alignClass}`}
                    >
                      {column.label}
                    </th>
                  )
                }
                const sortKey = column.key as PrioritySortKey
                const active = sort.key === sortKey
                const ariaSort = active
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className={`px-4 py-3 ${alignClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(sortKey)}
                      className={`group inline-flex items-center gap-1.5 rounded-md font-display text-[10.5px] font-semibold tracking-[0.14em] uppercase transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
                        active ? 'text-accent' : 'text-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {column.label}
                      <SortIcon active={active} direction={sort.direction} />
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {visible.length > 0 ? (
              visible.map((row) => <PriorityRowCells key={row.key} row={row} />)
            ) : (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-12 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-slate-500">
                      <SearchX className="size-5" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <p className="text-[12.5px] leading-relaxed text-slate-400">{emptyMessage}</p>
                    {rows.length > 0 && filter !== 'All' && (
                      <button
                        type="button"
                        onClick={() => handleFilter('All')}
                        className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 font-display text-[12px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none"
                      >
                        Clear filter
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {sorted.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-white/[0.06] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-[11.5px] text-slate-500">
            Showing{' '}
            <span className="font-medium text-slate-300 tabular-nums">
              {showingFrom}–{showingTo}
            </span>{' '}
            of{' '}
            <span className="font-medium text-slate-300 tabular-nums">
              {formatCountNumber(sorted.length)}
            </span>{' '}
            prioritized {sorted.length === 1 ? 'pothole' : 'potholes'}
          </p>

          {totalPages > 1 && (
            <nav aria-label="Priority worklist pagination" className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-slate-300"
              >
                <ChevronLeft className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
              <span className="min-w-[5.5rem] px-1 text-center font-mono text-[11px] text-slate-400 tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
                className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:text-slate-300"
              >
                <ChevronRight className="size-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
  )
}

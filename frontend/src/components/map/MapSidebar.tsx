import {
  ChevronRight,
  Flame,
  Layers,
  MapPin,
  MousePointer2,
  RefreshCw,
  RotateCcw,
  X,
  type LucideIcon,
} from 'lucide-react'

import SeverityBadge from '../SeverityBadge'
import { formatCoordinate } from '../../lib/format'
import type { MappedPothole } from '../../lib/map'
import { SEVERITY_COLORS, SEVERITY_ORDER } from '../../lib/severity'
import type { Severity } from '../../services/api'

const CHIP_ACTIVE: Record<Severity, string> = {
  Low: 'border-sev-low/50 bg-sev-low/12 text-sev-low hover:bg-sev-low/18',
  Medium: 'border-sev-medium/50 bg-sev-medium/12 text-sev-medium hover:bg-sev-medium/18',
  High: 'border-sev-high/50 bg-sev-high/12 text-sev-high hover:bg-sev-high/18',
}

const COUNT_ACTIVE: Record<Severity, string> = {
  Low: 'bg-sev-low/15 text-sev-low',
  Medium: 'bg-sev-medium/15 text-sev-medium',
  High: 'bg-sev-high/15 text-sev-high',
}

/* -------------------------------------------------------------------------- */
/* Small building blocks                                                      */
/* -------------------------------------------------------------------------- */

interface StatCardProps {
  label: string
  value: number
  color: string
  icon?: LucideIcon
}

function StatCard({ label, value, color, icon: Icon }: StatCardProps) {
  return (
    <div className="glass-soft rounded-2xl px-3 py-2.5">
      <p className="flex items-center gap-1.5 font-display text-[9.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
        {Icon ? (
          <Icon className="size-3 text-accent" strokeWidth={2.2} aria-hidden="true" />
        ) : (
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
          />
        )}
        {label}
      </p>
      <p
        className="mt-1.5 font-display text-[22px] leading-none font-semibold tabular-nums"
        style={{ color }}
      >
        {value}
      </p>
    </div>
  )
}

interface ToggleRowProps {
  icon: LucideIcon
  label: string
  description: string
  checked: boolean
  onToggle: () => void
}

function ToggleRow({ icon: Icon, label, description, checked, onToggle }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
        checked
          ? 'border-accent/30 bg-accent/[0.08]'
          : 'border-white/[0.07] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.045]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-xl border transition-colors duration-200 ${
          checked
            ? 'border-accent/30 bg-accent/15 text-accent shadow-[0_0_18px_-8px_rgba(34,211,238,0.9)]'
            : 'border-white/[0.08] bg-white/[0.04] text-slate-500'
        }`}
      >
        <Icon className="size-4" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block font-display text-[12.5px] font-semibold transition-colors ${
            checked ? 'text-white' : 'text-slate-300'
          }`}
        >
          {label}
        </span>
        <span className="mt-0.5 block truncate text-[10.5px] text-slate-500">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 ${
          checked ? 'border-accent/50 bg-accent/70' : 'border-white/10 bg-white/[0.07]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
            checked ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Sidebar                                                                    */
/* -------------------------------------------------------------------------- */

export interface MapSidebarProps {
  /** Mobile drawer state (desktop always shows the panel). */
  open: boolean
  onClose: () => void
  /** Potholes with valid GPS coordinates, before severity filtering. */
  mappedCount: number
  counts: Record<Severity, number>
  activeSeverities: readonly Severity[]
  onToggleSeverity: (severity: Severity) => void
  onResetSeverities: () => void
  clustersOn: boolean
  onToggleClusters: () => void
  heatmapOn: boolean
  onToggleHeatmap: () => void
  /** GPS-valid potholes that match the active severity filters. */
  potholes: readonly MappedPothole[]
  selectedKey: string | null
  onSelect: (pothole: MappedPothole) => void
  onRefresh: () => void
  refreshing: boolean
}

export default function MapSidebar({
  open,
  onClose,
  mappedCount,
  counts,
  activeSeverities,
  onToggleSeverity,
  onResetSeverities,
  clustersOn,
  onToggleClusters,
  heatmapOn,
  onToggleHeatmap,
  potholes,
  selectedKey,
  onSelect,
  onRefresh,
  refreshing,
}: MapSidebarProps) {
  const allSelected = activeSeverities.length === SEVERITY_ORDER.length

  return (
    <aside
      id="map-sidebar"
      aria-label="Map filters and pothole list"
      className={`glass absolute top-3 bottom-3 left-3 z-30 flex w-[min(22rem,calc(100%-1.5rem))] flex-col overflow-hidden rounded-3xl transition-[transform,opacity,visibility] duration-300 ease-out lg:visible lg:top-4 lg:bottom-4 lg:left-4 lg:w-[23rem] lg:translate-x-0 lg:opacity-100 ${
        open ? 'visible translate-x-0 opacity-100' : 'invisible -translate-x-[calc(100%+1.25rem)] opacity-0'
      }`}
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/[0.07] px-5 pt-5 pb-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-display text-[10px] font-semibold tracking-[0.22em] text-accent uppercase">
            <span className="h-px w-5 bg-gradient-to-r from-accent to-transparent" />
            Geo Intelligence
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold tracking-tight text-white">
            Pothole Map
          </h2>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
            GPS-tagged detections from your video runs.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label="Refresh potholes"
            title="Refresh potholes"
            className="grid size-8 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-colors hover:border-accent/40 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? 'animate-spin text-accent' : ''}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters and pothole list"
            className="grid size-8 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-300 transition-colors hover:border-white/20 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none lg:hidden"
          >
            <X className="size-4" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Total mapped" value={mappedCount} color="#22d3ee" icon={MapPin} />
          {SEVERITY_ORDER.map((severity) => (
            <StatCard
              key={severity}
              label={severity}
              value={counts[severity]}
              color={SEVERITY_COLORS[severity]}
            />
          ))}
        </div>

        {/* Severity filter chips */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-display text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
              Severity filter
            </p>
            {!allSelected && (
              <button
                type="button"
                onClick={onResetSeverities}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-accent transition-colors hover:bg-accent/10 hover:text-accent-soft focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none"
              >
                <RotateCcw className="size-2.5" strokeWidth={2.4} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by severity">
            {SEVERITY_ORDER.map((severity) => {
              const active = activeSeverities.includes(severity)
              const color = SEVERITY_COLORS[severity]
              return (
                <button
                  key={severity}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleSeverity(severity)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-display text-[11.5px] font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
                    active
                      ? CHIP_ACTIVE[severity]
                      : 'border-white/[0.08] bg-white/[0.03] text-slate-500 hover:border-white/15 hover:text-slate-300'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full transition-opacity"
                    style={{
                      backgroundColor: color,
                      boxShadow: active ? `0 0 9px ${color}` : 'none',
                      opacity: active ? 1 : 0.45,
                    }}
                  />
                  {severity}
                  <span
                    className={`rounded-full px-1.5 py-px font-mono text-[10px] leading-tight tabular-nums ${
                      active ? COUNT_ACTIVE[severity] : 'bg-white/[0.06] text-slate-500'
                    }`}
                  >
                    {counts[severity]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Layer toggles */}
        <div className="space-y-1.5">
          <ToggleRow
            icon={Layers}
            label="Clusters"
            description="Group nearby markers by worst severity"
            checked={clustersOn}
            onToggle={onToggleClusters}
          />
          <ToggleRow
            icon={Flame}
            label="Heatmap"
            description="Density weighted by severity (1–3)"
            checked={heatmapOn}
            onToggle={onToggleHeatmap}
          />
        </div>

        {/* Pothole list */}
        <div className="border-t border-white/[0.07] pt-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-display text-[10px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
              Potholes
              <span className="rounded-full bg-white/[0.07] px-1.5 py-px font-mono text-[10px] tracking-normal text-slate-300 tabular-nums">
                {potholes.length}
              </span>
            </p>
            <span className="font-mono text-[9.5px] text-slate-500 tabular-nums">
              {potholes.length} of {mappedCount}
            </span>
          </div>

          {potholes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-3 py-4 text-center text-[11px] leading-relaxed text-slate-500">
              No potholes match the selected severities.
              <br />
              Turn a severity chip back on to see them.
            </p>
          ) : (
            <ul className="space-y-1">
              {potholes.map((pothole) => {
                const selected = selectedKey === pothole.key
                const color = SEVERITY_COLORS[pothole.severity]
                return (
                  <li key={pothole.key}>
                    <button
                      type="button"
                      onClick={() => onSelect(pothole)}
                      aria-current={selected ? 'true' : undefined}
                      className={`group flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
                        selected
                          ? 'border-accent/35 bg-accent/[0.09]'
                          : 'border-transparent hover:border-white/[0.08] hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: color,
                          boxShadow: `0 0 10px ${color}`,
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[11.5px] font-medium text-slate-200">
                            #{pothole.id}
                          </span>
                          <SeverityBadge severity={pothole.severity} />
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-slate-400">
                          {formatCoordinate(pothole.lat)}, {formatCoordinate(pothole.lon)}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className={`size-3.5 shrink-0 transition-all duration-200 ${
                          selected
                            ? 'translate-x-0.5 text-accent'
                            : 'text-slate-600 group-hover:translate-x-0.5 group-hover:text-slate-300'
                        }`}
                        strokeWidth={2.2}
                      />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Footer hint */}
      <div className="flex shrink-0 items-center gap-1.5 border-t border-white/[0.07] px-5 py-3 text-[10.5px] text-slate-500">
        <MousePointer2 className="size-3 shrink-0 text-accent/80" aria-hidden="true" />
        Select a pothole to fly to it and open its details.
      </div>
    </aside>
  )
}

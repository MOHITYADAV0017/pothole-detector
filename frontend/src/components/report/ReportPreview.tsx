import { Info } from 'lucide-react'

import { formatCountNumber, formatINR } from '../../lib/analytics'
import { formatCoordinate } from '../../lib/format'
import { formatReportDate } from '../../lib/report'
import { SEVERITY_COLORS } from '../../lib/severity'
import { SEVERITIES, type Analytics, type Pothole, type Severity } from '../../services/api'

const PAPER_BADGE: Record<Severity, string> = {
  Low: 'border-emerald-300 bg-emerald-100 text-emerald-800',
  Medium: 'border-amber-300 bg-amber-100 text-amber-800',
  High: 'border-red-300 bg-red-100 text-red-800',
}

function PaperSeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-display text-[10px] font-semibold ${
        PAPER_BADGE[severity] ?? PAPER_BADGE.Low
      }`}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full"
        style={{ backgroundColor: SEVERITY_COLORS[severity] ?? SEVERITY_COLORS.Low }}
      />
      {severity}
    </span>
  )
}

interface ReportPreviewProps {
  title: string
  preparedBy: string
  location: string
  date: string
  analytics: Analytics
  filteredPotholes: readonly Pothole[]
  totalPotholes: number
}

/** Live A4-style white paper preview of the report. */
export default function ReportPreview({
  title,
  preparedBy,
  location,
  date,
  analytics,
  filteredPotholes,
  totalPotholes,
}: ReportPreviewProps) {
  const displayTitle = title.trim() || 'Untitled report'
  const displayPreparedBy = preparedBy.trim() || '-'
  const displayLocation = location.trim() || '-'
  const displayDate = formatReportDate(date)

  return (
    <div>
      <article
        aria-label="Report preview"
        className="relative flex w-full flex-col overflow-hidden rounded-[10px] bg-[#fcfcfa] text-slate-800 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.95),0_8px_30px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 lg:aspect-[210/297]"
      >
        <div
          aria-hidden="true"
          className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#0891b2] via-[#22d3ee] to-[#0891b2]"
        />

        <header className="px-6 pt-5 pb-4 sm:px-8 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[9px] font-bold tracking-[0.2em] text-[#0e7490] uppercase">
                <span
                  aria-hidden="true"
                  className="inline-block size-1.5 rounded-full bg-[#22d3ee]"
                />
                RoadSense AI · Inspection Report
              </p>
              <h2 className="mt-1.5 font-display text-[21px] leading-tight font-bold tracking-tight break-words text-slate-900 sm:text-[23px]">
                {displayTitle}
              </h2>
            </div>
            <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] font-bold tracking-[0.16em] text-slate-500 uppercase">
              Preview
            </span>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-[11px] sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                Prepared by
              </dt>
              <dd className="mt-0.5 truncate font-medium text-slate-800">
                {displayPreparedBy}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                Location / area
              </dt>
              <dd className="mt-0.5 truncate font-medium text-slate-800">{displayLocation}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                Date
              </dt>
              <dd className="mt-0.5 font-medium text-slate-800">{displayDate}</dd>
            </div>
          </dl>
        </header>

        <div className="px-6 sm:px-8">
          <h3 className="text-[9.5px] font-bold tracking-[0.18em] text-slate-500 uppercase">
            Summary
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
              <p className="text-[9px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                Total potholes
              </p>
              <p className="mt-0.5 font-display text-lg leading-tight font-bold text-slate-900 tabular-nums">
                {formatCountNumber(analytics.total)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5">
              <p className="text-[9px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                Estimated repair cost
              </p>
              <p className="mt-0.5 font-display text-lg leading-tight font-bold text-slate-900 tabular-nums">
                {formatINR(analytics.estimated_cost_inr)}
              </p>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2">
            {SEVERITIES.map((severity) => (
              <div
                key={severity}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: SEVERITY_COLORS[severity] }}
                  />
                  {severity}
                </span>
                <span className="font-display text-[15px] leading-none font-bold text-slate-900 tabular-nums">
                  {formatCountNumber(analytics.severity_counts[severity] ?? 0)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-4 flex min-h-0 flex-1 flex-col px-6 sm:px-8">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[9.5px] font-bold tracking-[0.18em] text-slate-500 uppercase">
              Pothole register
            </h3>
            <p className="text-[10px] text-slate-500 tabular-nums">
              {formatCountNumber(filteredPotholes.length)} of {formatCountNumber(totalPotholes)}{' '}
              shown
            </p>
          </div>

          <div className="mt-2 max-h-[22rem] min-h-0 flex-1 overflow-auto rounded-lg border border-slate-200 lg:max-h-none">
            <table className="w-full border-collapse text-left text-[11px]">
              <caption className="sr-only">
                Potholes included in the report preview with ID, severity, latitude and longitude
              </caption>
              <thead className="sticky top-0 z-[1] bg-slate-100 text-[9px] tracking-[0.12em] text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    ID
                  </th>
                  <th scope="col" className="px-3 py-2 font-semibold">
                    Severity
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">
                    Latitude
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">
                    Longitude
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPotholes.map((pothole, index) => (
                  <tr
                    key={`${String(pothole.id)}-${index}`}
                    className="odd:bg-white even:bg-slate-50/50"
                  >
                    <td className="px-3 py-2 font-medium text-slate-700 tabular-nums">
                      #{pothole.id}
                    </td>
                    <td className="px-3 py-2">
                      <PaperSeverityBadge severity={pothole.severity} />
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[10.5px] text-slate-600 tabular-nums">
                      {formatCoordinate(pothole.lat)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[10.5px] text-slate-600 tabular-nums">
                      {formatCoordinate(pothole.lon)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPotholes.length === 0 && (
              <div className="grid place-items-center px-4 py-10 text-center text-[11.5px] leading-relaxed text-slate-500">
                {totalPotholes > 0
                  ? 'No potholes match the selected severities. Tick a severity option to include them in the preview.'
                  : 'No potholes recorded yet.'}
              </div>
            )}
          </div>
        </section>

        <footer className="mt-4 flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 px-6 py-3.5 text-[10px] text-slate-500 sm:px-8">
          <span>Generated by RoadSense AI</span>
          <span className="font-medium text-slate-400">{displayDate}</span>
        </footer>
      </article>

      <p className="mt-3 flex items-start gap-2 px-1 text-[11.5px] leading-relaxed text-slate-500">
        <Info className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
        The downloaded PDF comes from the backend report generator and may look different from this
        preview.
      </p>
    </div>
  )
}

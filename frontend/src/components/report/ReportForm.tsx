import {
  Check,
  Download,
  Info,
  Loader2,
  Mail,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react'
import type { FormEvent } from 'react'

import { formatCountNumber } from '../../lib/analytics'
import { buildReportMailtoUrl } from '../../lib/report'
import { SEVERITIES, type Severity } from '../../services/api'

export interface ReportFormValues {
  title: string
  preparedBy: string
  location: string
  date: string
  included: Record<Severity, boolean>
  email: string
}

const INPUT_CLASS =
  'w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 text-[13px] text-slate-100 placeholder:text-slate-600 transition-colors duration-200 hover:border-white/15 focus:border-accent/50 focus:bg-white/[0.05] focus:ring-2 focus:ring-accent/20 focus:outline-none'

const LABEL_CLASS =
  'block text-[11px] font-medium tracking-[0.12em] text-slate-400 uppercase'

const SEVERITY_CHOICE_STYLES: Record<
  Severity,
  { checked: string; box: string; label: string }
> = {
  Low: {
    checked: 'border-sev-low/35 bg-sev-low/[0.08]',
    box: 'border-sev-low/50 bg-sev-low/20 text-sev-low',
    label: 'text-sev-low',
  },
  Medium: {
    checked: 'border-sev-medium/35 bg-sev-medium/[0.08]',
    box: 'border-sev-medium/50 bg-sev-medium/20 text-sev-medium',
    label: 'text-sev-medium',
  },
  High: {
    checked: 'border-sev-high/35 bg-sev-high/[0.08]',
    box: 'border-sev-high/50 bg-sev-high/20 text-sev-high',
    label: 'text-sev-high',
  },
}

interface ReportFormProps {
  values: ReportFormValues
  onChange: (patch: Partial<ReportFormValues>) => void
  onToggleSeverity: (severity: Severity) => void
  severityCounts: Record<Severity, number>
  includedCount: number
  includedCounts: Record<Severity, number>
  estimatedCostInr: number | null
  downloading: boolean
  refreshing: boolean
  onDownload: () => void
  onRefresh: () => void
}

/** Left-column report options form with severity filters and mailto action. */
export default function ReportForm({
  values,
  onChange,
  onToggleSeverity,
  severityCounts,
  includedCount,
  includedCounts,
  estimatedCostInr,
  downloading,
  refreshing,
  onDownload,
  onRefresh,
}: ReportFormProps) {
  const mailtoUrl = buildReportMailtoUrl({
    recipient: values.email,
    title: values.title,
    preparedBy: values.preparedBy,
    location: values.location,
    date: values.date,
    includedCount,
    includedCounts,
    estimatedCostInr,
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!downloading && !refreshing) onDownload()
  }

  const busy = downloading || refreshing

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby="report-options-heading"
      className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <header className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_26px_-12px_rgba(34,211,238,0.8)]">
          <SlidersHorizontal className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="report-options-heading"
            className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]"
          >
            Report options
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Customise the preview before exporting.
          </p>
        </div>
      </header>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="report-title" className={LABEL_CLASS}>
            Report title
          </label>
          <input
            id="report-title"
            name="title"
            type="text"
            value={values.title}
            onChange={(event) => onChange({ title: event.target.value })}
            placeholder="Road Condition Report"
            className={`mt-1.5 ${INPUT_CLASS}`}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="report-prepared-by" className={LABEL_CLASS}>
              Prepared by
            </label>
            <input
              id="report-prepared-by"
              name="preparedBy"
              type="text"
              value={values.preparedBy}
              onChange={(event) => onChange({ preparedBy: event.target.value })}
              placeholder="Name or department"
              autoComplete="name"
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
          </div>
          <div>
            <label htmlFor="report-date" className={LABEL_CLASS}>
              Date
            </label>
            <input
              id="report-date"
              name="date"
              type="date"
              value={values.date}
              onChange={(event) => onChange({ date: event.target.value })}
              className={`mt-1.5 ${INPUT_CLASS}`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="report-location" className={LABEL_CLASS}>
            Location / area name
          </label>
          <input
            id="report-location"
            name="location"
            type="text"
            value={values.location}
            onChange={(event) => onChange({ location: event.target.value })}
            placeholder="e.g. Connaught Place, New Delhi"
            className={`mt-1.5 ${INPUT_CLASS}`}
          />
        </div>

        <fieldset>
          <legend className={LABEL_CLASS}>Severities in preview</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {SEVERITIES.map((severity) => {
              const checked = values.included[severity]
              const style = SEVERITY_CHOICE_STYLES[severity]
              return (
                <label
                  key={severity}
                  className={`relative flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-2.5 transition-colors duration-150 select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/60 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-night ${
                    checked
                      ? style.checked
                      : 'border-white/[0.07] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <input
                    type="checkbox"
                    name="severity"
                    value={severity}
                    checked={checked}
                    onChange={() => onToggleSeverity(severity)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`grid size-[18px] shrink-0 place-items-center rounded-md border transition-colors duration-150 ${
                      checked
                        ? style.box
                        : 'border-white/20 bg-white/[0.02] text-transparent'
                    }`}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  <span
                    className={`font-display text-[11.5px] font-semibold whitespace-nowrap ${
                      checked ? style.label : 'text-slate-400'
                    }`}
                  >
                    {severity}
                  </span>
                  <span className="ml-auto hidden font-mono text-[10px] text-slate-500 tabular-nums sm:inline">
                    {formatCountNumber(severityCounts[severity] ?? 0)}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="report-email" className={LABEL_CLASS}>
              Send to municipal body
            </label>
            <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9.5px] font-medium tracking-wide text-slate-500 uppercase">
              Optional
            </span>
          </div>
          <input
            id="report-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => onChange({ email: event.target.value })}
            placeholder="roads@municipal.gov.in"
            className={`mt-1.5 ${INPUT_CLASS}`}
          />

          <a
            href={mailtoUrl}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-4 py-2.5 font-display text-[12.5px] font-semibold text-accent-soft transition-colors duration-200 hover:border-accent/50 hover:bg-accent/15 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
          >
            <Mail className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
            Send email summary
          </a>

          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
            <Info className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
            Download the PDF and attach it to the email
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none motion-safe:hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-accent"
        >
          {downloading ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <Download className="size-4" strokeWidth={2.2} aria-hidden="true" />
          )}
          {downloading ? 'Generating PDF…' : 'Download PDF'}
        </button>
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-display text-[13px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw
            className={`size-3.5 ${refreshing ? 'animate-spin text-accent' : ''}`}
            strokeWidth={2.2}
            aria-hidden="true"
          />
          Refresh data
        </button>
      </div>
    </form>
  )
}

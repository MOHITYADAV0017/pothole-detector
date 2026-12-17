import { formatCountNumber, formatINR } from './analytics'
import { SEVERITIES, type Severity } from '../services/api'

/* -------------------------------------------------------------------------- */
/* Dates                                                                      */
/* -------------------------------------------------------------------------- */

/** Today's date in local time as YYYY-MM-DD (the value format of <input type="date">). */
export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Formats a YYYY-MM-DD date as "17 December 2026". Invalid or empty values
 * fall back to the raw text, or "-" when blank.
 */
export function formatReportDate(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return '-'
  const match = ISO_DATE_PATTERN.exec(trimmed)
  if (!match) return trimmed

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return trimmed
  }

  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  } catch {
    return trimmed
  }
}

/* -------------------------------------------------------------------------- */
/* Severity filtering                                                         */
/* -------------------------------------------------------------------------- */

/** Keeps only potholes whose severity is ticked in the report options. */
export function filterPotholesBySeverity<T extends { severity: Severity }>(
  potholes: readonly T[],
  included: Record<Severity, boolean>,
): T[] {
  return potholes.filter((pothole) => included[pothole.severity] === true)
}

/* -------------------------------------------------------------------------- */
/* Email draft (mailto)                                                       */
/* -------------------------------------------------------------------------- */

export interface MailtoSummaryInput {
  recipient: string
  title: string
  preparedBy: string
  location: string
  date: string
  includedCount: number
  includedCounts: Record<Severity, number>
  estimatedCostInr: number | null
}

/**
 * Builds a mailto: link with a prefilled subject and short plain-text summary.
 * The backend cannot send email or attach files, so the user attaches the
 * downloaded PDF in their mail client.
 */
export function buildReportMailtoUrl(input: MailtoSummaryInput): string {
  const title = input.title.trim() || 'Road Condition Report'
  const location = input.location.trim()
  const preparedBy = input.preparedBy.trim()
  const recipient = input.recipient.trim().replace(/\s+/g, '')

  const subject = location ? `${title} — ${location}` : title
  const lines = [
    'Hello,',
    '',
    'Please find the road condition summary below.',
    '',
    `Report: ${title}`,
    `Date: ${formatReportDate(input.date)}`,
    `Prepared by: ${preparedBy || '-'}`,
    `Location / area: ${location || '-'}`,
    '',
    'Potholes included in this report:',
    `- Total: ${formatCountNumber(input.includedCount)}`,
    ...SEVERITIES.map(
      (severity) => `- ${severity}: ${formatCountNumber(input.includedCounts[severity] ?? 0)}`,
    ),
    `Estimated repair cost: ${formatINR(input.estimatedCostInr)} (all stored potholes)`,
    '',
    'Regards,',
    preparedBy || 'RoadSense AI',
  ]

  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
  return `mailto:${recipient}?${query}`
}

/* -------------------------------------------------------------------------- */
/* File download                                                              */
/* -------------------------------------------------------------------------- */

/** Saves a Blob in the browser using a temporary object URL. */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

import type { Pothole, Severity } from '../services/api'

export const SEVERITY_ORDER: readonly Severity[] = ['Low', 'Medium', 'High']

/** Exact severity colours from the design system. */
export const SEVERITY_COLORS: Record<Severity, string> = {
  Low: '#22C55E',
  Medium: '#F59E0B',
  High: '#EF4444',
}

export function countBySeverity(potholes: readonly Pothole[]): Record<Severity, number> {
  const counts: Record<Severity, number> = { Low: 0, Medium: 0, High: 0 }
  for (const pothole of potholes) {
    const severity = pothole.severity
    if (severity === 'High' || severity === 'Medium' || severity === 'Low') {
      counts[severity] += 1
    } else {
      counts.Low += 1
    }
  }
  return counts
}

import { useEffect } from 'react'

export const APP_NAME = 'RoadSense AI'
export const DEFAULT_DOCUMENT_TITLE = `${APP_NAME} — Pothole Intelligence`

/**
 * Keeps `document.title` in sync with the active route. Pass `null` for the
 * home page to use the full brand title.
 */
export function usePageTitle(title: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : DEFAULT_DOCUMENT_TITLE
  }, [title])
}

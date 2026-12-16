import { API_BASE_URL } from '../services/api'

function extensionOf(name: string): string {
  const index = name.lastIndexOf('.')
  return index >= 0 ? name.slice(index + 1).toLowerCase() : ''
}

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png'])
const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png'])

/** Validates the file chosen for image detection (JPG, JPEG or PNG). */
export function validateImageFile(file: File): string | null {
  const ext = extensionOf(file.name)
  const type = file.type.toLowerCase()
  if (IMAGE_EXTENSIONS.has(ext) || IMAGE_MIME_TYPES.has(type)) return null
  return 'Unsupported image type. Please choose a JPG, JPEG or PNG file.'
}

const VIDEO_EXTENSIONS = new Set(['mp4', 'mov'])
const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/quicktime'])

/** Validates the file chosen for video detection (MP4 or MOV). */
export function validateVideoFile(file: File): string | null {
  const ext = extensionOf(file.name)
  const type = file.type.toLowerCase()
  if (VIDEO_EXTENSIONS.has(ext) || VIDEO_MIME_TYPES.has(type)) return null
  return 'Unsupported video type. Please choose an MP4 or MOV file.'
}

const CSV_EXTENSIONS = new Set(['csv'])
const CSV_MIME_TYPES = new Set([
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'text/plain',
])

/** Validates the optional GPS log (CSV with time_sec, lat, lon columns). */
export function validateCsvFile(file: File): string | null {
  const ext = extensionOf(file.name)
  const type = file.type.toLowerCase()
  if (CSV_EXTENSIONS.has(ext) || CSV_MIME_TYPES.has(type)) return null
  return 'Unsupported GPS log. Please choose a CSV file with time_sec, lat and lon columns.'
}

/**
 * Turns `annotated_image` from the backend into a usable `<img src>`.
 * Accepts data URLs, absolute/relative URLs, or raw base64 strings and is
 * defensive about missing/blank values.
 */
export function resolveAnnotatedImageSrc(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^(data:|blob:|https?:\/\/)/i.test(trimmed)) return trimmed
  if (trimmed.startsWith('/')) return `${API_BASE_URL}${trimmed}`
  return `data:image/jpeg;base64,${trimmed}`
}

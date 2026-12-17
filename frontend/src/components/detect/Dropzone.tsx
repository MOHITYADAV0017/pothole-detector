import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { RefreshCw, UploadCloud, X, type LucideIcon } from 'lucide-react'
import { formatFileSize } from '../../lib/format'

interface DropzoneProps {
  /** `accept` attribute forwarded to the hidden file input. */
  accept: string
  label: string
  hint: string
  icon?: LucideIcon
  file: File | null
  onFile: (file: File) => void
  onClear: () => void
  /** Returns an error message when the file is not acceptable. */
  validate: (file: File) => string | null
  onInvalid: (message: string) => void
  disabled?: boolean
  /** Compact horizontal variant (used for the optional GPS CSV). */
  compact?: boolean
  /** Preview rendered when a file is selected. */
  children?: ReactNode
}

/**
 * Drag-and-drop + click-to-browse file picker with a filled state that shows
 * the chosen file's name, size, preview and replace/remove actions.
 */
export default function Dropzone({
  accept,
  label,
  hint,
  icon: Icon = UploadCloud,
  file,
  onFile,
  onClear,
  validate,
  onInvalid,
  disabled = false,
  compact = false,
  children,
}: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [dragActive, setDragActive] = useState(false)

  const openPicker = () => {
    if (!disabled) inputRef.current?.click()
  }

  const acceptFile = (candidate: File | null | undefined) => {
    if (!candidate) return
    const message = validate(candidate)
    if (message) {
      onInvalid(message)
      return
    }
    onFile(candidate)
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (disabled) return
    dragDepth.current += 1
    setDragActive(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (disabled) return
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragActive(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setDragActive(false)
    if (disabled) return
    acceptFile(event.dataTransfer?.files?.[0])
  }

  return (
    <div
      data-cursor="drop"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-2xl border border-dashed transition-all duration-200 ${
        dragActive
          ? 'border-accent/70 bg-accent/[0.07] shadow-[0_0_0_4px_rgba(34,211,238,0.08)]'
          : file
            ? 'border-white/10 bg-white/[0.02]'
            : 'border-white/15 bg-white/[0.02] hover:border-accent/45 hover:bg-white/[0.035]'
      } ${disabled ? 'opacity-80' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        onChange={(event) => {
          acceptFile(event.target.files?.[0])
          // Allow selecting the same file again after removing it.
          event.target.value = ''
        }}
      />

      {!file ? (
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          className={`group flex w-full items-center rounded-2xl text-left focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed ${
            compact
              ? 'gap-3 px-4 py-3.5'
              : 'flex-col justify-center gap-3 px-6 py-10 text-center sm:py-12'
          }`}
        >
          <span
            className={`grid shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_28px_-10px_rgba(34,211,238,0.8)] transition-transform duration-300 group-hover:scale-105 ${
              compact ? 'size-10' : 'size-12'
            }`}
          >
            <Icon
              className={compact ? 'size-[18px]' : 'size-5'}
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <span className={compact ? 'min-w-0 flex-1' : 'flex flex-col items-center'}>
            <span
              className={`block font-display font-semibold tracking-tight text-white ${
                compact ? 'text-sm' : 'text-base'
              }`}
            >
              {label}
            </span>
            <span
              className={`mt-0.5 block text-xs leading-relaxed text-slate-400 ${
                compact ? '' : 'max-w-xs'
              }`}
            >
              {hint}
            </span>
          </span>
          {compact && (
            <span className="shrink-0 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-display text-[11px] font-medium text-slate-300 transition-colors group-hover:border-accent/40 group-hover:text-white">
              Browse
            </span>
          )}
        </button>
      ) : (
        <div className={compact ? 'p-3' : 'p-3 sm:p-4'}>
          {children}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 ${
              children ? 'mt-3' : ''
            } ${compact ? 'px-1 pb-0.5' : 'px-1'}`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className="truncate font-display text-[13px] font-medium text-white"
                  title={file.name}
                >
                  {file.name}
                </p>
                <p className="text-[11px] text-slate-500">{formatFileSize(file.size)}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                data-cursor="hover"
                onClick={openPicker}
                disabled={disabled}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                data-cursor="hover"
                onClick={onClear}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:border-sev-high/40 hover:text-sev-high focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drag hint overlay while dragging over a filled zone */}
      {dragActive && file && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center rounded-2xl bg-night/80 backdrop-blur-sm">
          <span className="flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 font-display text-sm font-medium text-accent-soft">
            <UploadCloud className="size-4" aria-hidden="true" />
            Drop to replace
          </span>
        </div>
      )}
    </div>
  )
}

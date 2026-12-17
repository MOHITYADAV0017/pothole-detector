import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react'
import { useToastStore, type ToastItem, type ToastVariant } from '../store/useToastStore'

interface VariantStyle {
  icon: LucideIcon
  iconWrap: string
  bar: string
}

const VARIANT_STYLES: Record<ToastVariant, VariantStyle> = {
  success: {
    icon: CheckCircle2,
    iconWrap: 'border-sev-low/35 bg-sev-low/12 text-sev-low',
    bar: 'bg-sev-low',
  },
  error: {
    icon: AlertTriangle,
    iconWrap: 'border-sev-high/35 bg-sev-high/12 text-sev-high',
    bar: 'bg-sev-high',
  },
  info: {
    icon: Info,
    iconWrap: 'border-accent/35 bg-accent/12 text-accent',
    bar: 'bg-accent',
  },
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const style = VARIANT_STYLES[item.variant]
  const Icon = style.icon

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 28, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 28, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      role={item.variant === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#11141c]/95 py-3.5 pr-10 pl-4 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl"
    >
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
      <span
        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border ${style.iconWrap}`}
      >
        <Icon className="size-4" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-semibold tracking-tight text-white">{item.title}</p>
        {item.description && (
          <p className="mt-0.5 text-xs leading-relaxed break-words text-slate-400">
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </motion.div>
  )
}

/** Fixed toast viewport rendered once by the app layout. */
export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed top-20 right-4 z-[70] flex w-[min(calc(100vw-2rem),24rem)] flex-col gap-2.5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </AnimatePresence>
    </div>
  )
}

import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

interface PageShellProps {
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
}

/**
 * Minimal themed placeholder used by pages that haven't been built yet.
 */
export default function PageShell({ eyebrow, title, description, icon: Icon }: PageShellProps) {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-2xl"
      >
        <p className="mb-3 flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
          <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
          {eyebrow}
        </p>
        <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
          {title}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{description}</p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="glass-soft relative mt-8 flex min-h-[46vh] flex-1 items-center justify-center overflow-hidden rounded-3xl border-dashed"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.07),transparent_65%)]"
        />
        <div className="relative flex flex-col items-center gap-3 px-6 text-center">
          <span className="grid size-12 place-items-center rounded-2xl border border-accent/20 bg-accent/[0.07] text-accent shadow-[0_0_30px_-10px_rgba(34,211,238,0.6)]">
            <Icon className="size-5" strokeWidth={2} />
          </span>
          <p className="font-display text-sm font-medium text-slate-300">{title} workspace</p>
          <p className="max-w-xs text-xs leading-relaxed text-slate-500">
            Empty canvas — ready for the next build step.
          </p>
        </div>
      </motion.div>
    </section>
  )
}

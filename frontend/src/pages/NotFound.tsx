import { motion } from 'framer-motion'
import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="glass flex max-w-md flex-col items-center gap-4 rounded-3xl px-8 py-10"
      >
        <span className="grid size-12 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_30px_-10px_rgba(34,211,238,0.7)]">
          <Compass className="size-5" />
        </span>
        <p className="font-display text-5xl font-semibold tracking-tight text-gradient-accent">404</p>
        <h1 className="font-display text-xl font-semibold text-white">Off the mapped route</h1>
        <p className="text-sm leading-relaxed text-slate-400">
          This road doesn&apos;t exist yet. Head back to familiar ground.
        </p>
        <Link
          to="/"
          className="mt-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent-soft transition-colors hover:bg-accent/15 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>
      </motion.div>
    </section>
  )
}

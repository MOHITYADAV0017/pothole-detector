import { motion } from 'framer-motion'
import {
  ArrowDownUp,
  ArrowUpRight,
  Building2,
  Camera,
  CloudRain,
  Cpu,
  FileText,
  Fingerprint,
  Gauge,
  HardHat,
  IndianRupee,
  Layers,
  MapPin,
  Radar,
  Ruler,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import Hero from '../components/hero/Hero'
import { usePageTitle } from '../lib/usePageTitle'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

interface Feature {
  icon: LucideIcon
  title: string
  description: string
}

const FEATURES: readonly Feature[] = [
  {
    icon: Radar,
    title: 'Object tracking',
    description:
      'ByteTrack keeps one stable ID locked on every pothole across frames, so duplicates never inflate your count.',
  },
  {
    icon: MapPin,
    title: 'GPS tagging',
    description:
      'Pair a GPS log with your footage and every detection is pinned to real-world coordinates.',
  },
  {
    icon: ArrowDownUp,
    title: 'Depth estimation',
    description:
      'Monocular depth (MiDaS) estimates how far each crater cuts below the road surface.',
  },
  {
    icon: Ruler,
    title: 'Real size in cm',
    description:
      'Measurements are converted to centimetres, giving crews field-ready numbers instead of pixel guesses.',
  },
  {
    icon: Gauge,
    title: 'Severity score',
    description:
      'Each pothole is graded Low, Medium or High from its footprint and depth so risk is obvious at a glance.',
  },
  {
    icon: FileText,
    title: 'Auto PDF report',
    description:
      'Turn the full pothole inventory into a clean, shareable PDF report with a single API call.',
  },
  {
    icon: IndianRupee,
    title: 'Repair priority & cost',
    description:
      'Detections are ranked by risk with an estimated repair cost in INR, so budgets go where they matter most.',
  },
  {
    icon: CloudRain,
    title: 'Night / rain robustness',
    description:
      'Built for real roads — detection holds up in low light, wet asphalt and bad weather.',
  },
]

interface Step {
  icon: LucideIcon
  title: string
  caption: string
}

const STEPS: readonly Step[] = [
  { icon: Camera, title: 'Camera', caption: 'Dashcam or phone footage captures the road.' },
  { icon: Cpu, title: 'YOLOv8 detection', caption: 'Potholes are spotted frame by frame.' },
  { icon: Fingerprint, title: 'ByteTrack IDs', caption: 'Each pothole keeps one consistent ID.' },
  { icon: Layers, title: 'Depth', caption: 'Crater depth is estimated in centimetres.' },
  { icon: MapPin, title: 'GPS map', caption: 'Detections are pinned to their coordinates.' },
  { icon: FileText, title: 'PDF report', caption: 'Priorities, costs and evidence exported.' },
]

interface Audience {
  icon: LucideIcon
  title: string
  description: string
}

const AUDIENCES: readonly Audience[] = [
  {
    icon: Building2,
    title: 'Municipal bodies',
    description: 'Ward-level road health data for smarter budgets and faster maintenance.',
  },
  {
    icon: HardHat,
    title: 'PWD',
    description: 'Condition tracking for city roads and highways, with evidence behind every claim.',
  },
  {
    icon: Wrench,
    title: 'Contractors',
    description: 'Prioritized repair lists with cost estimates, ready to schedule crews.',
  },
  {
    icon: Users,
    title: 'Citizens',
    description: 'Visibility into rough roads and the repairs planned around them.',
  },
]

const TECH_STACK: readonly string[] = [
  'Python',
  'YOLOv8',
  'OpenCV',
  'MiDaS',
  'Folium',
  'FastAPI',
  'React',
]

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
      className="max-w-2xl"
    >
      <p className="mb-3 flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
        <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{description}</p>
    </motion.div>
  )
}

function FeatureGrid() {
  return (
    <section id="features" className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <SectionHeader
        eyebrow="Capabilities"
        title="From raw road footage to repair orders"
        description="A complete vision pipeline that measures the damage, understands the risk and hands your team an actionable list."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: (index % 4) * 0.07,
                ease: EASE_OUT_EXPO,
              }}
              className="h-full"
            >
              <article className="glass group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/35 hover:shadow-[0_26px_55px_-26px_rgba(34,211,238,0.5)] sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-accent/12 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                />

                <span className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/10 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-300 group-hover:border-accent/45 group-hover:bg-accent/15 group-hover:text-accent-soft">
                  <Icon className="size-[21px]" strokeWidth={2} aria-hidden="true" />
                </span>

                <h3 className="relative mt-5 font-display text-[16.5px] font-semibold tracking-tight text-white">
                  {feature.title}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </article>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8"
    >
      <SectionHeader
        eyebrow="Workflow"
        title="How it works"
        description="Six stages take footage from the road to a report a decision-maker can act on."
      />

      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        className="glass relative mt-10 overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.09),transparent_60%)]"
        />

        <div className="relative">
          {/* Connector behind the step icons on desktop */}
          <div
            aria-hidden="true"
            className="absolute top-7 right-[8.33%] left-[8.33%] hidden h-px bg-gradient-to-r from-accent/10 via-accent/50 to-accent/10 lg:block"
          />

          <ol className="relative grid grid-cols-1 gap-9 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6 lg:gap-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.li
                  key={step.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.09, ease: EASE_OUT_EXPO }}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="relative grid size-14 place-items-center rounded-2xl border border-accent/25 bg-night text-accent shadow-[0_0_34px_-12px_rgba(34,211,238,0.85)]">
                    <Icon className="size-6" strokeWidth={1.9} aria-hidden="true" />
                    <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full border border-accent/40 bg-night font-display text-[10px] font-semibold text-accent-soft">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[15px] font-semibold tracking-tight text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 max-w-[15rem] text-xs leading-relaxed text-slate-400 lg:max-w-[10.5rem]">
                    {step.caption}
                  </p>
                </motion.li>
              )
            })}
          </ol>
        </div>
      </motion.div>
    </section>
  )
}

function WhoUsesIt() {
  return (
    <section id="users" className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <SectionHeader
        eyebrow="Who it's for"
        title="Built for everyone who owns the road"
        description="From city hall to the neighbourhood commute, the same detection data serves every stakeholder."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {AUDIENCES.map((audience, index) => {
          const Icon = audience.icon
          return (
            <motion.div
              key={audience.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: EASE_OUT_EXPO,
              }}
              className="h-full"
            >
              <article className="glass-soft group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/30 hover:bg-white/[0.05]">
                <div className="flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-accent transition-colors duration-300 group-hover:border-accent/40 group-hover:bg-accent/10">
                    <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="size-4 text-slate-600 transition-colors duration-300 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-5 font-display text-[17px] font-semibold tracking-tight text-white">
                  {audience.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {audience.description}
                </p>
              </article>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

function TechStackStrip() {
  return (
    <section id="stack" className="mx-auto w-full max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        className="glass relative flex flex-col gap-6 overflow-hidden rounded-3xl px-6 py-7 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-10 size-56 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative shrink-0">
          <p className="font-display text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
            Tech stack
          </p>
          <p className="mt-2 font-display text-lg font-semibold tracking-tight text-white">
            Computer vision on the edge, reports in the cloud
          </p>
          <p className="mt-1 text-sm text-slate-400">
            The tools powering detection, mapping and reporting.
          </p>
        </div>

        <ul className="relative flex flex-wrap gap-2.5 lg:justify-end">
          {TECH_STACK.map((tech) => (
            <li key={tech}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-display text-[13px] font-medium text-slate-200 transition-colors duration-300 hover:border-accent/40 hover:bg-accent/10 hover:text-white">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
                {tech}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function Home() {
  usePageTitle(null)

  return (
    <div className="flex w-full flex-col">
      <Hero />
      <FeatureGrid />
      <HowItWorks />
      <WhoUsesIt />
      <TechStackStrip />
    </div>
  )
}

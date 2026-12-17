import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  FileText,
  Home,
  Map as MapIcon,
  Menu,
  Route,
  ScanLine,
  X,
  Zap,
  ZapOff,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useMotionStore } from '../store/useMotionStore'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/detect', label: 'Detect', icon: ScanLine },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/report', label: 'Report', icon: FileText },
]

function isRouteActive(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}

function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-200 ${
        on ? 'border-accent/50 bg-accent/70' : 'border-white/10 bg-white/[0.07]'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out ${
          on ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </span>
  )
}

/** Desktop pill toggle: labelled "Reduce motion" with an on/off switch. */
function MotionToggle() {
  const reduced = useMotionStore((state) => state.reduced)
  const setReduced = useMotionStore((state) => state.setReduced)
  const Icon = reduced ? ZapOff : Zap

  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      aria-label="Reduce motion"
      title={reduced ? 'Reduce motion: on' : 'Reduce motion: off'}
      onClick={() => setReduced(!reduced)}
      className={`group inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none ${
        reduced
          ? 'border-accent/35 bg-accent/10 text-accent-soft'
          : 'border-white/[0.07] bg-white/[0.03] text-slate-300 hover:border-white/15 hover:text-white'
      }`}
    >
      <Icon
        className={`size-3.5 shrink-0 ${reduced ? 'text-accent' : 'text-slate-500 group-hover:text-slate-300'}`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <span className="font-display text-[11px] font-medium tracking-[0.12em] whitespace-nowrap uppercase">
        Reduce motion
      </span>
      <SwitchTrack on={reduced} />
    </button>
  )
}

/** Compact icon + switch used on tablet and mobile top bars. */
function CompactMotionToggle() {
  const reduced = useMotionStore((state) => state.reduced)
  const setReduced = useMotionStore((state) => state.setReduced)
  const Icon = reduced ? ZapOff : Zap

  return (
    <button
      type="button"
      role="switch"
      aria-checked={reduced}
      aria-label="Reduce motion"
      title={reduced ? 'Reduce motion: on' : 'Reduce motion: off'}
      onClick={() => setReduced(!reduced)}
      className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-2.5 transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none ${
        reduced
          ? 'border-accent/35 bg-accent/10'
          : 'border-white/[0.08] bg-white/[0.04] hover:border-accent/40'
      }`}
    >
      <Icon
        className={`size-4 shrink-0 ${reduced ? 'text-accent' : 'text-slate-400'}`}
        strokeWidth={2}
        aria-hidden="true"
      />
      <SwitchTrack on={reduced} />
    </button>
  )
}

export default function Navbar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const reduced = useMotionStore((state) => state.reduced)
  const setReduced = useMotionStore((state) => state.setReduced)
  const DrawerMotionIcon = reduced ? ZapOff : Zap

  // Lock body scroll while the mobile drawer is open, and close on Escape.
  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-white/[0.07] bg-night/70 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-night/55">
        {/* Thin cyan light-leak along the bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
        />

        <nav
          aria-label="Primary"
          className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-4 lg:px-8"
        >
          {/* Brand */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night"
            aria-label="RoadSense AI — home"
          >
            <span className="relative grid size-9 place-items-center rounded-xl border border-accent/30 bg-gradient-to-br from-accent/25 via-accent/10 to-transparent shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)] transition-transform duration-300 group-hover:scale-105">
              <Route className="size-[18px] text-accent" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight whitespace-nowrap text-white">
              RoadSense<span className="text-gradient-accent"> AI</span>
            </span>
          </Link>

          {/* Desktop navigation (lg+) */}
          <ul className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.035] p-1 backdrop-blur-md lg:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = isRouteActive(pathname, to)
              return (
                <li key={to} className="relative">
                  <NavLink
                    to={to}
                    end={to === '/'}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 lg:px-4 ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full border border-accent/25 bg-accent/12 shadow-[0_0_22px_-8px_rgba(34,211,238,0.8)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon
                      className={`relative size-4 transition-colors ${
                        active ? 'text-accent' : 'text-slate-500'
                      }`}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="relative">{label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>

          {/* Desktop right side (lg+): live status + reduce motion toggle */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 xl:flex">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              <span className="font-display text-[11px] font-medium tracking-[0.14em] text-slate-300 uppercase">
                Live
              </span>
            </div>
            <MotionToggle />
          </div>

          {/* Mobile / tablet top-bar controls (below lg) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <CompactMotionToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="grid size-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-200 transition-colors hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none"
            >
              {mobileOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile / tablet navigation drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-white/[0.06] lg:hidden"
            >
              <div className="mx-auto w-full max-w-7xl px-4 pt-3 pb-4 sm:px-6">
                <ul className="flex flex-col gap-1">
                  {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                    const active = isRouteActive(pathname, to)
                    return (
                      <li key={to}>
                        <NavLink
                          to={to}
                          end={to === '/'}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none ${
                            active
                              ? 'border-accent/25 bg-accent/12 text-white'
                              : 'border-transparent text-slate-300 hover:bg-white/[0.04] hover:text-white'
                          }`}
                        >
                          <Icon
                            className={`size-4 ${active ? 'text-accent' : 'text-slate-500'}`}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          {label}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reduced}
                  onClick={() => setReduced(!reduced)}
                  className={`mt-3 flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none ${
                    reduced
                      ? 'border-accent/30 bg-accent/[0.08] text-accent-soft'
                      : 'border-white/[0.07] bg-white/[0.025] text-slate-200 hover:border-white/15 hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <DrawerMotionIcon
                      className={`size-4 ${reduced ? 'text-accent' : 'text-slate-400'}`}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    Reduce motion
                  </span>
                  <SwitchTrack on={reduced} />
                </button>
                <p className="mt-2 px-1 text-[11px] leading-relaxed text-slate-500">
                  Turns off the 3D hero and motion effects. Saved on this device.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

import { create } from 'zustand'

export const MOTION_STORAGE_KEY = 'roadsense-reduce-motion'

interface MotionStore {
  /** True when the 3D hero and non-essential animations should be disabled. */
  reduced: boolean
  setReduced: (reduced: boolean) => void
  toggle: () => void
}

function readStoredPreference(): boolean | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY)
    if (stored === '1') return true
    if (stored === '0') return false
  } catch {
    // Storage can be unavailable (private mode / blocked cookies) — fall back
    // to the OS-level media query.
  }
  return null
}

function systemPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function applyMotionClass(reduced: boolean): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('reduce-motion', reduced)
  root.dataset.reduceMotion = reduced ? 'true' : 'false'
}

const initialReduced = readStoredPreference() ?? systemPrefersReducedMotion()
applyMotionClass(initialReduced)

/**
 * Global motion preference. Initialised from localStorage (falling back to the
 * OS `prefers-reduced-motion` setting) and persisted whenever the user flips
 * the navbar toggle.
 */
export const useMotionStore = create<MotionStore>((set, get) => ({
  reduced: initialReduced,
  setReduced: (reduced) => {
    set({ reduced })
    applyMotionClass(reduced)
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, reduced ? '1' : '0')
    } catch {
      // Ignore storage failures; the preference still applies for this session.
    }
  },
  toggle: () => get().setReduced(!get().reduced),
}))

/** Convenience selector for components that only need the boolean. */
export function useAppReducedMotion(): boolean {
  return useMotionStore((state) => state.reduced)
}

// Follow live OS preference changes unless the user has explicitly chosen a
// value (stored in localStorage).
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  media.addEventListener('change', (event) => {
    if (readStoredPreference() !== null) return
    useMotionStore.setState({ reduced: event.matches })
    applyMotionClass(event.matches)
  })
}

import { useEffect, useRef, useState } from 'react'
import { useAppReducedMotion } from '../store/useMotionStore'

type CursorMode = 'default' | 'hover' | 'drop' | 'text'

/**
 * Only enabled on devices with a fine pointer (mouse/trackpad). Touch devices
 * keep the native system cursor; the global Reduce motion toggle unmounts the
 * custom cursor and restores the native cursor when enabled.
 */
const ACTIVE_QUERY = '(pointer: fine)'

const TEXT_INPUT_SELECTOR = [
  'input:not([type])',
  'input[type="text"]',
  'input[type="search"]',
  'input[type="email"]',
  'input[type="url"]',
  'input[type="tel"]',
  'input[type="password"]',
  'input[type="number"]',
  'textarea',
  '[contenteditable="true"]',
  '[contenteditable=""]',
].join(',')

const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  '[role="button"]',
  '[role="tab"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="switch"]',
  'select',
  'summary',
  'label',
  '.cursor-pointer',
  // Glass cards / panels across the app
  '.glass',
  '.glass-soft',
].join(',')

const MARKED_MODES: readonly CursorMode[] = ['default', 'hover', 'drop', 'text']

function resolveMode(target: EventTarget | null): CursorMode {
  if (!(target instanceof Element)) return 'default'

  // Text inputs always take priority: ring becomes a slim vertical caret.
  if (target.closest(TEXT_INPUT_SELECTOR)) return 'text'

  // Explicit opt-in markers (e.g. data-cursor="drop" on Detect upload zones).
  const marked = target.closest<HTMLElement>('[data-cursor]')
  const markedMode = marked?.dataset.cursor as CursorMode | undefined
  if (markedMode && MARKED_MODES.includes(markedMode)) return markedMode

  if (target.closest(INTERACTIVE_SELECTOR)) return 'hover'
  return 'default'
}

/**
 * Premium custom cursor:
 * - 8px solid cyan dot that tracks the pointer instantly
 * - 36px thin cyan ring that trails with a smooth requestAnimationFrame lerp
 * - Grows to 60px with a faint cyan fill over interactive elements and cards
 * - Shows a tiny "Drop" label inside Detect upload zones
 * - Collapses into a vertical bar over text inputs
 * - Shrinks on press and emits a soft ripple on click
 *
 * The dot/ring/ripples are positioned purely with `translate3d` transforms and
 * driven by a single window `mousemove` listener (no React re-renders on move).
 */
export default function CustomCursor() {
  const appReducedMotion = useAppReducedMotion()
  const [enabled, setEnabled] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(ACTIVE_QUERY).matches
      : false,
  )

  const active = enabled && !appReducedMotion
  const cursorRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const ripplesRef = useRef<HTMLDivElement>(null)

  // React to media-query changes at runtime (e.g. reduced-motion toggled on).
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return

    const media = window.matchMedia(ACTIVE_QUERY)
    const handleChange = (event: MediaQueryListEvent) => setEnabled(event.matches)

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (!active) return

    const cursor = cursorRef.current
    const dot = dotRef.current
    const ring = ringRef.current
    const rippleLayer = ripplesRef.current
    if (!cursor || !dot || !ring) return

    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    let mode: CursorMode = 'default'
    let visible = false
    let pressed = false
    let lastTarget: EventTarget | null = null

    const point = { x: -100, y: -100, ringX: -100, ringY: -100 }
    let rafId = 0
    let lastFrame = 0

    const paintRing = () => {
      ring.style.transform = `translate3d(${point.ringX.toFixed(2)}px, ${point.ringY.toFixed(2)}px, 0)`
    }

    const frame = (now: number) => {
      rafId = 0
      const dt = Math.min(0.05, lastFrame ? (now - lastFrame) / 1000 : 1 / 60)
      lastFrame = now

      // Frame-rate independent exponential smoothing (smooth lag behind the dot).
      const ease = 1 - Math.exp(-16 * dt)
      point.ringX += (point.x - point.ringX) * ease
      point.ringY += (point.y - point.ringY) * ease

      const moving =
        Math.abs(point.x - point.ringX) > 0.1 || Math.abs(point.y - point.ringY) > 0.1
      if (!moving) {
        point.ringX = point.x
        point.ringY = point.y
      }

      paintRing()
      if (moving) rafId = window.requestAnimationFrame(frame)
    }

    const wake = () => {
      if (rafId) return
      lastFrame = 0
      rafId = window.requestAnimationFrame(frame)
    }

    const show = () => {
      if (visible) return
      visible = true
      cursor.dataset.visible = 'true'
    }

    const setPressed = (next: boolean) => {
      if (pressed === next) return
      pressed = next
      cursor.dataset.pressed = next ? 'true' : 'false'
    }

    const hide = () => {
      if (!visible && !pressed) return
      visible = false
      lastTarget = null
      cursor.dataset.visible = 'false'
      setPressed(false)
    }

    const handleMove = (event: MouseEvent) => {
      point.x = event.clientX
      point.y = event.clientY
      dot.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`

      // Release a stuck press if the mouseup happened outside the window.
      if (pressed && event.buttons === 0) setPressed(false)

      if (!visible) {
        // Snap the ring to the pointer on first entry instead of flying in.
        point.ringX = point.x
        point.ringY = point.y
        paintRing()
        show()
      }

      if (event.target !== lastTarget) {
        lastTarget = event.target
        const nextMode = resolveMode(event.target)
        if (nextMode !== mode) {
          mode = nextMode
          cursor.dataset.mode = nextMode
        }
      }

      wake()
    }

    const handleDown = (event: MouseEvent) => {
      if (event.button !== 0) return
      setPressed(true)
      if (!rippleLayer) return

      const ripple = document.createElement('span')
      ripple.className = 'cc-ripple'
      ripple.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`

      const rippleRing = document.createElement('span')
      rippleRing.className = 'cc-ripple-ring'
      ripple.append(rippleRing)
      rippleLayer.append(ripple)

      const removeRipple = () => ripple.remove()
      rippleRing.addEventListener('animationend', removeRipple, { once: true })
      // Safety net in case the animation is skipped.
      window.setTimeout(removeRipple, 900)
    }

    const handleUp = (event: MouseEvent) => {
      if (event.button === 0) setPressed(false)
    }

    const handleOut = (event: MouseEvent) => {
      // relatedTarget is null when the pointer leaves the browser window.
      if (!event.relatedTarget) hide()
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    window.addEventListener('mousedown', handleDown)
    window.addEventListener('mouseup', handleUp)
    window.addEventListener('blur', hide)
    document.addEventListener('mouseout', handleOut)

    return () => {
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mousedown', handleDown)
      window.removeEventListener('mouseup', handleUp)
      window.removeEventListener('blur', hide)
      document.removeEventListener('mouseout', handleOut)
      if (rafId) window.cancelAnimationFrame(rafId)
      rippleLayer?.replaceChildren()
    }
  }, [active])

  if (!active) return null

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="custom-cursor"
      data-visible="false"
      data-mode="default"
      data-pressed="false"
    >
      <div ref={dotRef} className="cc-dot" />
      <div ref={ringRef} className="cc-ring-wrap">
        <span className="cc-ring" />
        <span className="cc-label">Drop</span>
      </div>
      <div ref={ripplesRef} className="cc-ripples" />
    </div>
  )
}

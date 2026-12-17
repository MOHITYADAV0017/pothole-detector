import { animate, useMotionValue, useMotionValueEvent } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useAppReducedMotion } from '../../store/useMotionStore'

interface CountUpProps {
  /** Target value. `null` (or a non-finite number) renders the fallback instead. */
  value: number | null
  /** Formats the in-flight number for display. */
  format: (value: number) => string
  duration?: number
  delay?: number
  fallback?: string
  className?: string
}

/**
 * Framer-motion count-up: animates from 0 to `value` with an expo ease-out,
 * or snaps straight to the target when reduced motion is enabled (OS preference
 * or the global navbar toggle).
 */
export default function CountUp({
  value,
  format,
  duration = 1.2,
  delay = 0,
  fallback = '-',
  className = '',
}: CountUpProps) {
  const reduceMotion = useAppReducedMotion()
  const motionValue = useMotionValue(0)
  const [display, setDisplay] = useState(0)

  useMotionValueEvent(motionValue, 'change', (latest) => {
    setDisplay(latest)
  })

  useEffect(() => {
    if (value === null || !Number.isFinite(value)) return
    if (reduceMotion) {
      motionValue.set(value)
      return
    }
    motionValue.set(0)
    const controls = animate(motionValue, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    })
    return () => controls.stop()
  }, [delay, duration, motionValue, reduceMotion, value])

  if (value === null || !Number.isFinite(value)) {
    return <span className={className}>{fallback}</span>
  }

  return <span className={`tabular-nums ${className}`.trim()}>{format(display)}</span>
}

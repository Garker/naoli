import { useState, useEffect, useEffectEvent, useCallback } from 'react'
import { Clock } from '@/utils/clock'
export function useClock(onTick?: (ms: number) => void) {
  const [clock] = useState(() => new Clock(performance.now()))
  const [view, show] = useState(() => clock.read(performance.now()))
  const tick = useEffectEvent((ms: number) => onTick?.(ms))
  const pause = useCallback(() => {
    const now = performance.now()
    clock.pause(now)
    show(clock.read(now))
  }, [clock])
  function resume() {
    const now = performance.now()
    clock.resume(now)
    show(clock.read(now))
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') pause()
    }
    function visibility() {
      if (document.hidden) pause()
    }
    window.addEventListener('blur', pause)
    window.addEventListener('keydown', key)
    document.addEventListener('visibilitychange', visibility)
    visibility()
    return () => {
      window.removeEventListener('blur', pause)
      window.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [pause])
  useEffect(() => {
    let frame: number
    let previous = -Infinity
    function loop() {
      if (clock.phase === 'paused' || clock.phase === 'finished') return
      const now = performance.now()
      const current = clock.read(now)
      if (current.phase === 'running') tick(current.ms)
      if (now - previous >= 30 || view.phase !== current.phase) {
        show(current)
        previous = now
      }
      frame = requestAnimationFrame(loop)
    }
    loop()
    return () => cancelAnimationFrame(frame)
  }, [clock, view.phase])
  return { clock, view, pause, resume }
}

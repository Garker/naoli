import { useEffect, useEffectEvent, useReducer } from 'react'
import type { TrialPhase } from '@/games/trials'
import { useClock } from './useClock'

type Round<I> = {
  phase: TrialPhase
  step: (ms: number, input?: I) => boolean
  duration: number | null
}

// 同一轮的帧更新、截止判定与输入共用一个时钟和同步状态。
export function useGame<I>(round: Round<I>, finish: (ms: number) => void, feedback?: () => void) {
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  function advance(ms: number, input?: I) {
    if (!round.step(ms, input)) return
    if (input !== undefined) feedback?.()
    if (round.phase === 'finished') {
      timer.clock.finish(performance.now())
      finish(round.duration ?? ms)
    } else refresh()
  }
  const timer = useClock(advance)
  const visiblePhase = round.phase
  function respond(input: I) {
    if (visiblePhase !== round.phase) return
    if (timer.view.phase !== 'running' || timer.clock.phase !== 'running' || document.hidden) return
    advance(timer.clock.read(performance.now()).ms, input)
  }
  return { timer, respond }
}

export function useGameKey(active: boolean, handler: (key: string) => boolean) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!active || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
    if (e.repeat) {
      if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault()
      return
    }
    if (handler(e.key)) e.preventDefault()
  })
  useEffect(() => {
    function key(e: KeyboardEvent) {
      onKey(e)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
}

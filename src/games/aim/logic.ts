import type { AimConfig, AimEvent, Point } from '@/types'
import { mean } from '@/utils/math'
import { rate, type TrialPhase } from '../trials'

export const aimSettings = {
  简单: { limit: Infinity, initial: 3200, size: '大' },
  普通: { limit: Infinity, initial: 2500, size: '中' },
  困难: { limit: 2000, initial: 2000, size: '小' },
  专家: { limit: 1000, initial: 1000, size: '小' },
}
// 坐标相对整个场地，直径上限为短边的 22%，旋转屏幕后也保留边距。
export function nextTarget(previous?: Point, random = Math.random): Point {
  for (let i = 0; i < 16; i++) {
    const x = 0.12 + random() * 0.76,
      y = 0.12 + random() * 0.76
    if (!previous || Math.hypot(x - previous.x, y - previous.y) >= 0.28) return { x, y }
  }
  return {
    x: previous && previous.x > 0.5 ? 0.12 : 0.88,
    y: previous && previous.y > 0.5 ? 0.12 : 0.88,
  }
}
export type AimInput = { point: Point; width: number; height: number; diameter: number }
export function isHit(target: Point, { point, width, height, diameter }: AimInput) {
  return Math.hypot((target.x - point.x) * width, (target.y - point.y) * height) <= diameter / 2
}
export class AimRound {
  phase: TrialPhase = 'waiting'
  duration: number | null = null
  readonly events: AimEvent[] = []
  readonly limit: number
  since = 0
  target: Point
  hits = 0
  timeouts = 0
  misses = 0
  streak = 0
  constructor(
    readonly config: AimConfig,
    private random = Math.random,
  ) {
    this.limit = config.mode === '限时' ? config.seconds * 1000 : Infinity
    this.target = nextTarget(undefined, random)
  }
  get lifetime() {
    const settings = aimSettings[this.config.level]
    return this.config.mode === '生存'
      ? Math.max(260, settings.initial * 0.95 ** (this.hits + this.timeouts))
      : settings.limit
  }
  step(ms: number, input?: AimInput) {
    if (this.phase === 'finished') return false
    if (this.phase === 'waiting') {
      if (input) return false
      if (ms >= this.limit) return this.finish(this.limit)
      this.since = ms
      this.phase = 'stimulus'
      return true
    }
    const deadline = this.since + this.lifetime
    const timeout = deadline <= Math.min(ms, this.limit)
    if (!timeout && ms >= this.limit) return this.finish(this.limit)
    const at = timeout ? deadline : ms
    const event = {
      target: this.target,
      index: this.hits + this.timeouts + 1,
      ms: at - this.since,
      at,
    }
    if (timeout) {
      this.events.push({ ...event, outcome: '超时', point: null })
      this.timeouts++
      this.streak++
    } else if (input) {
      const hit = isHit(this.target, input)
      this.events.push({ ...event, outcome: hit ? '命中' : '误点', point: input.point })
      if (!hit) {
        this.misses++
        return true
      }
      this.hits++
      this.streak = 0
    } else return false
    if (
      (this.config.mode === '数量' && this.hits === this.config.count) ||
      (this.config.mode === '生存' && this.streak === 3)
    )
      return this.finish(at)
    if (ms >= this.limit) return this.finish(this.limit)
    this.target = nextTarget(this.target, this.random)
    this.phase = 'waiting'
    return true
  }
  private finish(ms: number) {
    this.duration = ms
    this.phase = 'finished'
    return true
  }
}
export function aimStats(events: AimEvent[]) {
  const times = events.filter((e) => e.outcome === '命中').map((e) => e.ms)
  const misses = events.filter((e) => e.outcome === '误点').length
  return {
    times,
    hits: times.length,
    misses,
    timeouts: events.length - times.length - misses,
    accuracy: rate(times.length, times.length + misses),
    average: mean(times),
    fastest: times.length ? times.reduce((a, b) => Math.min(a, b)) : null,
  }
}

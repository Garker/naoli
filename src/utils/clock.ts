export type Phase = 'countdown' | 'running' | 'paused' | 'finished'
export class Clock {
  phase: Phase = 'countdown'
  private start: number
  private elapsed = 0
  private pending = true
  constructor(now: number) {
    this.start = now + 3000
  }
  read(now: number) {
    if (this.phase === 'countdown' && now >= this.start) {
      this.phase = 'running'
      this.pending = false
    }
    return {
      phase: this.phase,
      ms: this.elapsed + (this.phase === 'running' ? now - this.start : 0),
      count: this.phase === 'countdown' ? Math.ceil((this.start - now) / 1000) : 0,
    }
  }
  pause(now: number) {
    if (this.phase === 'finished' || this.phase === 'paused') return
    this.elapsed = this.read(now).ms
    this.phase = 'paused'
  }
  resume(now: number) {
    if (this.phase !== 'paused') return
    this.start = now + (this.pending ? 3000 : 0)
    this.phase = this.pending ? 'countdown' : 'running'
  }
  finish(now: number) {
    this.elapsed = this.read(now).ms
    this.phase = 'finished'
    return this.elapsed
  }
}

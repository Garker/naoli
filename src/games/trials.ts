// 等待期结束时只由动画帧展示刺激。迟到的输入不能落到下一题。
export type TrialPhase = 'waiting' | 'stimulus' | 'feedback' | 'finished'
export abstract class Trials<A> {
  phase: TrialPhase = 'waiting'
  since = 0
  duration: number | null = null
  readonly answers: A[] = []
  private waiting: number
  constructor(
    readonly total: number,
    readonly limit: number,
    readonly practice: boolean,
    private delay: () => number,
  ) {
    this.waiting = delay()
  }
  get current() {
    return Math.min(this.total, this.answers.length + Number(this.phase !== 'feedback'))
  }
  protected abstract judge(choice: number | null, ms: number, wait: number): A
  protected early?(ms: number): A
  step(ms: number, input?: number) {
    const elapsed = ms - this.since
    if (this.phase === 'finished' || elapsed < 0) return false
    if (this.phase === 'feedback') {
      if (input !== undefined || elapsed < (this.practice ? 780 : 140)) return false
      if (this.answers.length === this.total) this.phase = 'finished'
      else {
        this.waiting = this.delay()
        this.phase = 'waiting'
      }
      this.since = ms
      return true
    }
    if (this.phase === 'waiting') {
      if (input === undefined) {
        if (elapsed < this.waiting) return false
        this.waiting = elapsed
        this.since = ms
        this.phase = 'stimulus'
        return true
      }
      const premature = this.early?.(elapsed)
      if (!premature) return false
      this.answers.push(premature)
    } else {
      const expired = elapsed >= this.limit
      if (!expired && input === undefined) return false
      this.answers.push(
        this.judge(expired ? null : (input ?? null), Math.min(elapsed, this.limit), this.waiting),
      )
      if (expired) ms = this.since + this.limit
    }
    this.since = ms
    this.phase = 'feedback'
    if (this.answers.length === this.total) {
      this.duration = ms
      if (!this.practice) this.phase = 'finished'
    }
    return true
  }
}
export const rate = (n: number, total: number) => (total ? (n * 100) / total : 0)

import type { GoAnswer, GoConfig } from '@/types'
import { mean, shuffle } from '@/utils/math'
import { rate, Trials } from '../trials'

export const goSettings = {
  简单: { limit: 1500, rounds: 30 },
  普通: { limit: 1000, rounds: 50 },
  困难: { limit: 700, rounds: 80 },
  专家: { limit: 500, rounds: 100 },
}
export function goSequence(total: number, random = Math.random) {
  return shuffle(
    Array.from({ length: total }, (_, i) => i < Math.round(total * 0.75)),
    random,
  )
}
export class GoRound extends Trials<GoAnswer> {
  readonly sequence: boolean[]
  constructor(config: GoConfig, practice = false, random = Math.random) {
    const { limit, rounds } = goSettings[config.level]
    super(practice ? 4 : rounds, limit, practice, () => 350 + Math.floor(random() * 651))
    this.sequence = goSequence(this.total, random)
  }
  get go() {
    return this.sequence[this.answers.length]
  }
  protected early(ms: number): GoAnswer {
    return { go: this.go, outcome: '提前', ms, wait: ms }
  }
  protected judge(choice: number | null, ms: number, wait: number): GoAnswer {
    const go = this.go
    return {
      go,
      ms,
      wait,
      outcome: go ? (choice === null ? '遗漏' : '命中') : choice === null ? '正确抑制' : '冲动',
    }
  }
}
export function goStats(answers: GoAnswer[]) {
  const go = answers.filter((a) => a.go).length
  const noGo = answers.length - go
  const times = answers.filter((a) => a.outcome === '命中').map((a) => a.ms)
  const average = mean(times)
  const count = (outcome: GoAnswer['outcome']) =>
    answers.filter((a) => a.outcome === outcome).length
  const inhibited = count('正确抑制'),
    omissions = count('遗漏'),
    impulses = count('冲动')
  return {
    accuracy: rate(times.length + inhibited, answers.length),
    hitRate: rate(times.length, go),
    inhibitionRate: rate(inhibited, noGo),
    average,
    impulses,
    impulseRate: rate(impulses, noGo),
    omissions,
    omissionRate: rate(omissions, go),
    early: count('提前'),
    deviation:
      average === null
        ? null
        : Math.sqrt(times.reduce((sum, t) => sum + (t - average) ** 2, 0) / times.length),
  }
}

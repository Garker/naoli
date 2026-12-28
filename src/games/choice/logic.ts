import type { ChoiceAnswer, ChoiceConfig } from '@/types'
import { mean, shuffle } from '@/utils/math'
import { rate, Trials } from '../trials'

export const choiceSettings = {
  简单: { count: 2, limit: 3000 },
  普通: { count: 4, limit: 2000 },
  困难: { count: 6, limit: 1500 },
  专家: { count: 8, limit: 1000 },
}
export type Option = { name: string; key: string; color?: string; symbol?: string; shape?: number }
const directions = [
  { name: '左', key: 'ArrowLeft', symbol: '←' },
  { name: '右', key: 'ArrowRight', symbol: '→' },
  { name: '上', key: 'ArrowUp', symbol: '↑' },
  { name: '下', key: 'ArrowDown', symbol: '↓' },
]
const colors = [
  '#ea3949',
  '#2873ed',
  '#13a566',
  '#f0c21a',
  '#924ada',
  '#fc801f',
  '#df419c',
  '#16bdce',
]
const shapes = ['圆形', '三角', '方形', '菱形', '星形', '心形', '十字', '五边形']
export function mapping({ mode, level }: ChoiceConfig): Option[] {
  const { count } = choiceSettings[level]
  if (mode === '方向') return directions.slice(0, count)
  return Array.from({ length: count }, (_, i) => {
    const key = String(i + 1)
    if (mode === '颜色') return { key, name: '红蓝绿黄紫橙粉青'[i], color: colors[i] }
    if (mode === '图形') return { key, name: shapes[i], shape: i }
    return { key, name: key }
  })
}
export function choiceSequence(count: number, total: number, random = Math.random) {
  const types = shuffle(
    Array.from({ length: count }, (_, i) => i),
    random,
  )
  return shuffle(
    Array.from({ length: total }, (_, i) => types[i % count]),
    random,
  )
}
export class ChoiceRound extends Trials<ChoiceAnswer> {
  readonly options: Option[]
  readonly sequence: number[]
  constructor(config: ChoiceConfig, practice = false, random = Math.random) {
    const options = mapping(config)
    super(
      practice ? Math.max(4, options.length) : config.rounds,
      choiceSettings[config.level].limit,
      practice,
      () => 180 + Math.floor(random() * 220),
    )
    this.options = options
    this.sequence = choiceSequence(options.length, this.total, random)
  }
  get stimulus() {
    return this.sequence[this.answers.length]
  }
  protected judge(choice: number | null, ms: number): ChoiceAnswer {
    const stimulus = this.stimulus
    return {
      stimulus,
      choice,
      ms,
      outcome: choice === null ? '超时' : choice === stimulus ? '正确' : '错选',
    }
  }
}
export function choiceStats(answers: ChoiceAnswer[]) {
  const hits = answers.filter((a) => a.outcome === '正确')
  const times = hits.map((a) => a.ms).sort((a, b) => a - b)
  const n = times.length
  return {
    times,
    average: mean(times),
    median: n ? (times[Math.floor((n - 1) / 2)] + times[Math.floor(n / 2)]) / 2 : null,
    fastest: times[0] ?? null,
    slowest: times.at(-1) ?? null,
    accuracy: rate(n, answers.length),
    wrong: answers.filter((a) => a.outcome === '错选').length,
    timeouts: answers.filter((a) => a.outcome === '超时').length,
    byType: (i: number) => mean(hits.filter((a) => a.stimulus === i).map((a) => a.ms)),
  }
}

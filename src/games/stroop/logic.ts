import type { Answer, Question, StroopConfig } from '@/types'
import { mean, shuffle } from '@/utils/math'

export const palette = [
  { name: '红', color: '#db3642' },
  { name: '黄', color: '#f1c40d' },
  { name: '蓝', color: '#2764ea' },
  { name: '绿', color: '#079956' },
  { name: '紫', color: '#953dd1' },
  { name: '橙', color: '#f77a15' },
  { name: '粉', color: '#ec479c' },
]
export const counts = { 简单: 3, 普通: 5, 困难: 7 }
export const questionLimit = 3000

// 每十题中四道一致、六道不一致。枚举可选组合避免重复抽取。
export function questionStream(config: StroopConfig, random = Math.random) {
  const n = counts[config.level]
  let bag: boolean[] = []
  let last: Question | undefined
  return () => {
    if (!bag.length)
      bag = shuffle(
        Array.from({ length: 10 }, (_, i) => i < 4),
        random,
      )
    const same = bag.pop()
    const rule = config.mode === '混合' ? (random() < 0.5 ? '颜色' : '文字') : config.mode
    const options: Question[] = []
    for (let ink = 0; ink < n; ink++)
      for (let word = 0; word < n; word++) {
        if ((ink === word) === same && !(last?.ink === ink && last.word === word))
          options.push({ ink, word, rule })
      }
    last = options[Math.floor(random() * options.length)]
    return last
  }
}
export function judge(question: Question, choice: number | null, ms: number): Answer {
  return {
    ...question,
    choice,
    ms,
    correct: choice === (question.rule === '颜色' ? question.ink : question.word),
  }
}
export function summarize(answers: Answer[]) {
  const hits = answers.filter((a) => a.correct)
  const times = hits.map((a) => a.ms)
  const same = mean(hits.filter((a) => a.ink === a.word).map((a) => a.ms))
  const different = mean(hits.filter((a) => a.ink !== a.word).map((a) => a.ms))
  return {
    total: answers.length,
    correct: hits.length,
    wrong: answers.length - hits.length,
    accuracy: answers.length ? (100 * hits.length) / answers.length : 0,
    average: mean(times),
    fastest: times.length ? times.reduce((a, b) => Math.min(a, b)) : null,
    same,
    different,
    effect: same === null || different === null ? null : different - same,
  }
}

// 一轮训练只维护一份题目序列，计时回调与用户输入共享同一截止时间。
export class StroopRound {
  readonly answers: Answer[] = []
  readonly limit: number
  private readonly perQuestion: number
  private readonly next: () => Question
  question: Question
  since = 0
  hits = 0
  constructor(config: StroopConfig) {
    this.limit = config.seconds * 1000 || Infinity
    this.perQuestion = config.level === '困难' ? questionLimit : Infinity
    this.next = questionStream(config)
    this.question = this.next()
  }
  step(ms: number, choice?: number) {
    const deadline = this.since + this.perQuestion
    const timeout = deadline <= Math.min(ms, this.limit)
    const finished = ms >= this.limit
    if (!timeout && (choice === undefined || finished)) return { finished }
    const at = timeout ? deadline : ms
    const entry = judge(this.question, timeout ? null : (choice ?? null), at - this.since)
    this.answers.push(entry)
    if (entry.correct) this.hits++
    this.since = at
    this.question = this.next()
    return { finished, entry }
  }
}

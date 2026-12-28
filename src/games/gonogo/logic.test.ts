import { expect, it } from 'vitest'
import { GoRound, goSequence, goStats } from './logic'
import type { GoConfig } from '@/types'
const config: GoConfig = { game: 'gonogo', mode: '抑制', level: '普通' }
it.each([4, 30, 50, 80, 100])('预生成 %i 轮并保持最接近 3:1 的比例', (n) => {
  const seq = goSequence(n, () => 0)
  expect(seq).toHaveLength(n)
  expect(seq.filter(Boolean)).toHaveLength(Math.round(n * 0.75))
  expect(seq).not.toEqual(goSequence(n, () => 0.99))
})
it('等待中提前操作只记一次，反馈期不可再次输入，下一轮等待结束才显示', () => {
  const r = new GoRound(config, false, () => 0)
  r.step(99, 1)
  r.step(100, 1)
  r.step(240, 1)
  expect(r.answers).toHaveLength(1)
  expect(r.answers[0].outcome).toBe('提前')
  r.step(240)
  expect(r.phase).toBe('waiting')
  r.step(589)
  expect(r.phase).toBe('waiting')
  r.step(591)
  expect(r.phase).toBe('stimulus')
  r.step(700.25, 1)
  expect(r.answers[1]).toMatchObject({ ms: 109.25, wait: 351, outcome: '命中' })
})
it('练习有反馈，Go 与 No-Go 按实际截止时间分别判定', () => {
  const r = new GoRound(config, true, () => 0.999)
  for (let i = 0; i < 4; i++) {
    r.step(i * 3000 + 1100)
    r.step(i * 3000 + (i === 0 ? 1200 : 2100), 1)
    expect(r.phase).toBe('feedback')
    r.step(i * 3000 + 2900)
  }
  expect(r.answers.map((a) => a.outcome)).toEqual(['命中', '遗漏', '遗漏', '正确抑制'])
  expect(r.phase).toBe('finished')
  expect(r.step(15100)).toBe(false)
  expect(r.duration).toBe(11100)
})
it('冲动、遗漏和提前分开统计，标准差只取 Go 命中', () => {
  const r = new GoRound(config, true, () => 0.999)
  for (let i = 0; i < 4; i++) {
    r.step(i * 3000 + 1100)
    r.step(i * 3000 + 1200 + i * 100, 1)
    r.step(i * 3000 + 2900)
  }
  expect(r.answers[3].outcome).toBe('冲动')
  expect(goStats(r.answers)).toMatchObject({
    hitRate: 100,
    accuracy: 75,
    inhibitionRate: 0,
    impulses: 1,
    impulseRate: 100,
    average: 200,
    deviation: Math.sqrt(20000 / 3),
  })
  expect(
    goStats([
      ...r.answers,
      { go: true, ms: 1000, wait: 350, outcome: '遗漏' },
      { go: false, ms: 12, wait: 12, outcome: '提前' },
    ]),
  ).toMatchObject({ accuracy: 50, omissionRate: 25, impulseRate: 50, early: 1 })
  expect(goStats([]).deviation).toBeNull()
})

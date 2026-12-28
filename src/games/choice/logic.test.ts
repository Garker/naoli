import { it, expect } from 'vitest'
import { choiceModes, reactionLevels, type ChoiceConfig } from '@/types'
import { choiceSettings, choiceSequence, ChoiceRound, choiceStats, mapping } from './logic'
const config: ChoiceConfig = { game: 'choice', mode: '方向', level: '专家', rounds: 20 }
it('方向不超过四种，所有模式映射唯一且稳定', () => {
  for (const mode of choiceModes)
    for (const level of reactionLevels) {
      const options = mapping({ ...config, mode, level })
      const size = choiceSettings[level].count
      expect(new Set(options.map((o) => o.key)).size).toBe(
        mode === '方向' ? Math.min(size, 4) : size,
      )
      expect(new ChoiceRound({ ...config, mode, level }).options).toEqual(options)
    }
})
it('各刺激出现次数差不超过一次，余数不固定分给第一项', () => {
  for (const total of [20, 50, 100])
    for (const count of [2, 4, 6, 8]) {
      const seq = choiceSequence(count, total, () => 0.31)
      const counts = Array.from({ length: count }, (_, i) => seq.filter((v) => v === i).length)
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
      expect(seq).toHaveLength(total)
    }
  expect(choiceSequence(8, 20, () => 0)).not.toEqual(choiceSequence(8, 20, () => 0.99))
})
it('等待期不响应，记录错选，超时输入不串题，最后一题仅结算一次', () => {
  const r = new ChoiceRound(config)
  expect(r.step(10, 0)).toBe(false)
  for (let i = 0; i < 20; i++) {
    const ms = i * 2000 + 500
    r.step(ms)
    expect(r.phase).toBe('stimulus')
    const key = (r.stimulus + Number(i === 0)) % 4
    r.step(ms + (i === 1 ? 1000 : 200), key)
    expect(r.step(ms + 1100, key)).toBe(false)
    r.step(ms + 1300)
  }
  expect(r.phase).toBe('finished')
  expect(r.answers[0].choice).not.toBe(r.answers[0].stimulus)
  expect(r.answers[1]).toMatchObject({ choice: null, outcome: '超时' })
  expect(choiceStats(r.answers)).toMatchObject({
    wrong: 1,
    timeouts: 1,
    accuracy: 90,
    average: 200,
  })
})
it('中位数、极值与分组平均仅取正确答案', () => {
  const hits = [400, 100, 200, 1200].map((ms, i) => ({
    ms,
    outcome: '正确' as const,
    stimulus: i % 2,
    choice: i % 2,
  }))
  expect(choiceStats(hits)).toMatchObject({
    average: 475,
    median: 300,
    fastest: 100,
    slowest: 1200,
  })
  expect(choiceStats(hits).byType(0)).toBe(300)
  expect(choiceStats(hits.slice(1)).median).toBe(200)
  expect(choiceStats([])).toMatchObject({ median: null, fastest: null, average: null })
})

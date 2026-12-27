import { describe, it, expect } from 'vitest'
import { StroopRound, counts, questionStream, summarize, judge } from './logic'
import { stroopLevels, type Question } from '@/types'

const q: Question = { ink: 1, word: 2, rule: '颜色' }
describe('斯特鲁普', () => {
  it.each(stroopLevels)('%s 难度每十题四道一致且无连续重复', (level) => {
    const next = questionStream({ game: 'stroop', level, mode: '混合', seconds: 60 })
    const questions = Array.from({ length: 200 }, next)
    for (let i = 0; i < questions.length; i += 10)
      expect(questions.slice(i, i + 10).filter((q) => q.ink === q.word)).toHaveLength(4)
    questions.forEach(({ ink, word }, i) => {
      expect(Math.max(ink, word)).toBeLessThan(counts[level])
      expect(Math.min(ink, word)).toBeGreaterThanOrEqual(0)
      if (i) expect([ink, word]).not.toEqual([questions[i - 1].ink, questions[i - 1].word])
    })
  })
  it('固定随机源也能生成题目，混合规则按随机数切换', () => {
    const config = { game: 'stroop', level: '简单', mode: '混合', seconds: 30 } as const
    expect(questionStream(config, () => 0)().rule).toBe('颜色')
    expect(questionStream(config, () => 0.9)().rule).toBe('文字')
  })
  it('根据颜色或字义判断，超时记错', () => {
    expect(judge(q, 1, 300).correct).toBe(true)
    expect(judge({ ...q, rule: '文字' }, 1, 300).correct).toBe(false)
    expect(judge({ ...q, rule: '文字' }, 2, 400).correct).toBe(true)
    expect(judge(q, null, 3000).correct).toBe(false)
  })
  it('错误不参与反应时间，干扰效应为不一致减一致', () => {
    expect(
      summarize([
        judge(q, 1, 430),
        judge(q, 1, 470),
        judge({ ...q, word: 1 }, 1, 300),
        judge(q, 2, 50),
      ]),
    ).toEqual({
      total: 4,
      correct: 3,
      wrong: 1,
      accuracy: 75,
      average: 400,
      fastest: 300,
      same: 300,
      different: 450,
      effect: 150,
    })
  })
  it('缺少正确样本时不伪造耗时', () => {
    expect(summarize([])).toMatchObject({ accuracy: 0, average: null, fastest: null, effect: null })
    expect(summarize([judge(q, 1, 2)]).effect).toBeNull()
  })
})
it('限时到达时计入最后一道完整超时，拒绝迟到输入', () => {
  const round = new StroopRound({ game: 'stroop', mode: '颜色', seconds: 30, level: '困难' })
  for (let i = 1; i <= 10; i++) {
    const { entry, finished } = round.step(i * 3000 + 6, 0)
    expect(entry).toMatchObject({ choice: null, correct: false, ms: 3000 })
    expect(finished).toBe(i === 10)
  }
  expect(round.step(30010, 1).entry).toBeUndefined()
  expect(round.answers).toHaveLength(10)
})
it('整轮时间先耗尽时，未到单题截止时间不记错', () => {
  const round = new StroopRound({ game: 'stroop', mode: '文字', seconds: 30, level: '普通' })
  round.step(1200.25, round.question.word)
  expect(round.hits).toBe(1)
  expect(round.step(30000, 2).finished).toBe(true)
  expect(round.answers).toHaveLength(1)
})

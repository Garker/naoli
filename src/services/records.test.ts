import { it, expect } from 'vitest'
import { activity, comparable, shiftDay, bestRecords, scoreText } from './records'
import type { GridRecord, AimRecord, ChoiceRecord } from '@/types'
const now = new Date(2026, 0, 2, 14)
function record(offset: number): GridRecord {
  return {
    id: String(offset),
    date: shiftDay(now, offset).getTime(),
    duration: 1500,
    game: 'schulte',
    level: '标准',
    mode: '正序',
    clicks: [],
  }
}
it('按本地日期跨年计数，同日只算一天，断开后停止', () => {
  expect(activity([0, 0, -1, -2, -4].map(record), now)).toMatchObject({
    today: 2,
    streak: 3,
    total: 7500,
  })
  expect(activity([-1, -2].map(record), now).streak).toBe(2)
  expect(activity([-2].map(record), now).streak).toBe(0)
})
it('不同模式或难度分开比较', () => {
  expect(comparable(record(0), record(1))).toBe(true)
  expect(comparable(record(0), { ...record(1), mode: '倒序' })).toBe(false)
  expect(comparable(record(0), { ...record(1), level: '入门' })).toBe(false)
})

it('历史最佳按目标数、模式、难度、时长和测试轮数分组，兼容旧记录', () => {
  const meta = { id: 'a', date: 0, duration: 3200 }
  const a: AimRecord = { ...meta, game: 'aim', level: '简单', mode: '数量', count: 20, events: [] }
  const c: ChoiceRecord = {
    ...meta,
    game: 'choice',
    level: '简单',
    mode: '数字',
    rounds: 20,
    answers: [],
  }
  const best = bestRecords([
    record(0),
    a,
    { ...a, duration: 1200 },
    { ...a, count: 30 },
    { ...a, level: '专家' },
    { ...meta, game: 'aim', mode: '限时', seconds: 30, level: '简单', events: [] },
    { ...meta, game: 'aim', mode: '限时', seconds: 60, level: '简单', events: [] },
    c,
    { ...c, mode: '颜色' },
    { ...c, rounds: 50 },
    { ...c, answers: [{ stimulus: 1, choice: 1, outcome: '正确', ms: 320 }] },
  ])
  expect(best).toHaveLength(9)
  expect(best.map(scoreText)).toEqual([
    '1.50 秒',
    '1.20 秒',
    '3.20 秒',
    '3.20 秒',
    '0 个',
    '0 个',
    '100%',
    '0%',
    '0%',
  ])
})

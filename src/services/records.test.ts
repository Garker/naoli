import { it, expect } from 'vitest'
import { activity, comparable, shiftDay } from './records'
import type { GridRecord } from '@/types'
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

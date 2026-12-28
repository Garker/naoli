import { it, expect } from 'vitest'
import { AimRound, aimStats, nextTarget, isHit } from './logic'
import type { Point } from '@/types'

const input = (point: Point) => ({ point, width: 500, height: 300, diameter: 40 })
it('场内留足半径，连续位置不重叠，随机源重复时也能换位', () => {
  let previous = { x: 0.5, y: 0.5 }
  for (let i = 0; i < 100; i++) {
    const next = nextTarget(previous, () => i / 100)
    for (const v of [next.x, next.y]) {
      expect(v).toBeGreaterThanOrEqual(0.12)
      expect(v).toBeLessThanOrEqual(0.88)
    }
    expect(Math.hypot(next.x - previous.x, next.y - previous.y)).toBeGreaterThanOrEqual(0.28)
    previous = next
  }
  expect(isHit({ x: 0.5, y: 0.5 }, input({ x: 0.53, y: 0.5 }))).toBe(true)
  expect(isHit({ x: 0.5, y: 0.5 }, input({ x: 0.53, y: 0.55 }))).toBe(false)
})
it('数量模式只统计命中，误点不换位，过期输入只算超时', () => {
  const r = new AimRound({ game: 'aim', mode: '数量', count: 20, level: '困难' })
  r.step(10)
  const target = r.target
  r.step(110, input({ x: 0, y: 0 }))
  expect(r.target).toBe(target)
  r.step(2010, input(target))
  expect(r.events.map((e) => e.outcome)).toEqual(['误点', '超时'])
  for (let i = 0; i < 20; i++) {
    const start = 2100 + i * 500
    r.step(start)
    r.step(start + 210.5, input(r.target))
    expect(r.step(start + 211, input(r.target))).toBe(false)
  }
  expect(r.phase).toBe('finished')
  expect(aimStats(r.events)).toMatchObject({
    hits: 20,
    timeouts: 1,
    misses: 1,
    accuracy: 2000 / 21,
    average: 210.5,
    fastest: 210.5,
  })
})
it('限时先于目标截止时不多算超时，结束后不再响应', () => {
  const r = new AimRound({ game: 'aim', mode: '限时', seconds: 30, level: '简单' })
  r.step(1)
  r.step(30001, input(r.target))
  expect(r.duration).toBe(30000)
  expect(r.step(30010)).toBe(false)
  expect(aimStats(r.events)).toMatchObject({ hits: 0, timeouts: 0, average: null, fastest: null })
})
it('生存模式逐渐加速，命中重置连漏，连续漏掉三次才结束', () => {
  const r = new AimRound({ game: 'aim', mode: '生存', level: '专家' })
  let ms = 0
  for (const hit of [false, false, true, false, false, false]) {
    expect(r.phase).toBe('waiting')
    r.step(ms)
    const lifetime = r.lifetime
    ms += hit ? 130 : lifetime + 1
    r.step(ms, hit ? input(r.target) : undefined)
    expect(r.lifetime).toBeLessThan(lifetime)
    if (hit) expect(r.streak).toBe(0)
  }
  expect(r.phase).toBe('finished')
  expect(r.timeouts).toBe(5)
})

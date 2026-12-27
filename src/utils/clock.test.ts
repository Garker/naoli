import { it, expect } from 'vitest'
import { Clock } from './clock'
it('倒计时结束后才计时，保留亚毫秒精度', () => {
  const clock = new Clock(100)
  expect(clock.read(100).count).toBe(3)
  expect(clock.read(3099).ms).toBe(0)
  expect(clock.read(3100).phase).toBe('running')
  expect(clock.read(3101.125).ms).toBe(1.125)
})
it('暂停和多次恢复均按绝对时间计算，不依赖渲染次数', () => {
  const clock = new Clock(0)
  clock.pause(3240)
  clock.pause(4000)
  expect(clock.read(5000).ms).toBe(240)
  clock.resume(6000)
  clock.resume(6050)
  clock.pause(6070)
  clock.resume(9999)
  expect(clock.finish(10000)).toBe(311)
  expect(clock.read(1e6)).toMatchObject({ phase: 'finished', ms: 311 })
})
it('倒计时被打断时重新倒数', () => {
  const clock = new Clock(0)
  clock.pause(1200)
  clock.resume(3000)
  expect(clock.read(4900)).toEqual({ phase: 'countdown', ms: 0, count: 2 })
  expect(clock.read(6010).ms).toBe(10)
})

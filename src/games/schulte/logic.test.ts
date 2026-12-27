import { describe, it, expect } from 'vitest'
import { shuffle } from '@/utils/math'
import { gridLevels, gridModes } from '@/types'
import { gridStep, createGrid, sizeOf, gridStats } from './logic'
describe('舒尔特方格', () => {
  it('Fisher-Yates 在每轮剩余范围内选择，不修改输入', () => {
    const original = [1, 2, 3, 4]
    expect(shuffle(original, () => 0)).toEqual([2, 3, 4, 1])
    expect(shuffle(original, () => 0.999)).toEqual(original)
    expect(original).toEqual([1, 2, 3, 4])
  })
  it.each(gridLevels)('%s 方格数字无重复无缺失', (level) => {
    const grid = createGrid(level)
    expect(grid.sort((a, b) => a - b)).toEqual(
      Array.from({ length: sizeOf(level) ** 2 }, (_, i) => i + 1),
    )
  })
  it.each(gridModes)('%s 模式错误不推进，正确推进一格', (mode) => {
    const cfg = { game: 'schulte', level: '入门', mode } as const
    const start = mode === '倒序' ? 9 : 1
    expect(gridStep(cfg, 0, 5, 500)).toMatchObject({
      done: 0,
      target: start,
      click: { correct: false },
    })
    expect(gridStep(cfg, 0, start, 740).done).toBe(1)
    expect(gridStep(cfg, 8, 10 - start, 930).done).toBe(9)
  })
  it('点击间隔排除首击之前的时间，包含点错的点击', () => {
    expect(
      gridStats([420, 700, 920].map((at, i) => ({ at, correct: i !== 1, number: i }))),
    ).toEqual({ wrong: 1, interval: 250 })
  })
})

import { gridLevels, type GridConfig, type GridLevel, type Click } from '@/types'
import { mean, shuffle } from '@/utils/math'
export const sizeOf = (level: GridLevel) => gridLevels.indexOf(level) + 3
export const createGrid = (level: GridLevel) =>
  shuffle(Array.from({ length: sizeOf(level) ** 2 }, (_, i) => i + 1))
export function targetFor(config: GridConfig, done: number) {
  const total = sizeOf(config.level) ** 2
  return config.mode === '倒序' ? total - done : done + 1
}
export function gridStep(config: GridConfig, done: number, number: number, at: number) {
  const target = targetFor(config, done)
  const correct = number === target
  return { done: done + Number(correct), click: { number, correct, at }, target }
}
export function gridStats(clicks: Click[]) {
  return {
    wrong: clicks.filter((c) => !c.correct).length,
    interval: mean(clicks.slice(1).map((c, i) => c.at - clicks[i].at)),
  }
}

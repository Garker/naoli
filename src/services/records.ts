import type { Training } from '@/types'
import { aimStats } from '@/games/aim/logic'
import { goStats } from '@/games/gonogo/logic'
import { choiceStats } from '@/games/choice/logic'
import { percent, sec } from '@/utils/format'
import { summarize } from '@/games/stroop/logic'
export const dayKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function shiftDay(date: Date, amount: number) {
  const d = new Date(date)
  d.setDate(date.getDate() + amount)
  return d
}
export function activity(records: Training[], now = new Date()) {
  const days = new Map<string, number>()
  let total = 0
  for (const r of records) {
    total += r.duration
    const key = dayKey(new Date(r.date))
    days.set(key, (days.get(key) ?? 0) + 1)
  }
  const today = days.get(dayKey(now)) ?? 0
  let streak = 0
  for (let i = today ? 0 : -1; days.has(dayKey(shiftDay(now, i))); i--) streak++
  return { today, total, streak, days }
}
export function variant(r: Training) {
  if (r.game === 'stroop') return r.seconds ? r.seconds + ' 秒' : '自由训练'
  if (r.game === 'aim') {
    if (r.mode === '数量') return r.count + ' 个'
    if (r.mode === '限时') return r.seconds + ' 秒'
  }
  if (r.game === 'choice') return r.rounds + ' 轮'
  return ''
}
export function description(r: Training) {
  return [r.mode + '模式', r.level, variant(r)].filter(Boolean).join(' · ')
}
export const comparable = (a: Training, b: Training) =>
  a.game === b.game && a.level === b.level && a.mode === b.mode && variant(a) === variant(b)
export function metric(r: Training) {
  if (r.game === 'schulte' || (r.game === 'aim' && r.mode === '数量'))
    return { name: '完成时间', unit: '秒', lower: true }
  if (r.game === 'aim') return { name: '命中数', unit: '个', lower: false }
  return { name: '正确率', unit: '%', lower: false }
}
export function averageReaction(r: Training) {
  switch (r.game) {
    case 'aim':
      return aimStats(r.events).average
    case 'choice':
      return choiceStats(r.answers).average
    case 'gonogo':
      return goStats(r.answers).average
    default:
      return null
  }
}
export function score(r: Training) {
  if ('score' in r && r.score) return r.score.value
  switch (r.game) {
    case 'schulte':
      return r.duration / 1000
    case 'aim':
      return r.mode === '数量' ? r.duration / 1000 : aimStats(r.events).hits
    case 'gonogo':
      return goStats(r.answers).accuracy
    case 'choice':
      return choiceStats(r.answers).accuracy
    case 'stroop':
      return summarize(r.answers).accuracy
  }
}
export function scoreText(r: Training) {
  const { unit } = metric(r)
  return unit === '秒' ? sec(r.duration) : unit === '%' ? percent(score(r)) : score(r) + ' 个'
}
export function bestRecords(records: Training[]) {
  const groups = new Map<string, Training>()
  for (const r of records) {
    const key = r.game + description(r)
    const best = groups.get(key)
    if (!best || (metric(r).lower ? score(r) < score(best) : score(r) > score(best)))
      groups.set(key, r)
  }
  return [...groups.values()]
}
export function exportData(records: Training[]) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = '脑力小站-' + dayKey(new Date()) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export function recordMeta(duration: number) {
  const date = Date.now()
  // 局域网 HTTP 预览时，部分移动浏览器没有 randomUUID。
  const id =
    crypto.randomUUID?.() ?? date + '-' + crypto.getRandomValues(new Uint32Array(2)).join('-')
  return { id, date, duration }
}

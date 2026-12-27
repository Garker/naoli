import type { Training } from '@/types'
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
export const comparable = (a: Training, b: Training) =>
  a.game === b.game &&
  a.level === b.level &&
  a.mode === b.mode &&
  (a.game !== 'stroop' || b.game !== 'stroop' || a.seconds === b.seconds)
export function score(r: Training) {
  return r.game === 'schulte' ? r.duration / 1000 : summarize(r.answers).accuracy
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

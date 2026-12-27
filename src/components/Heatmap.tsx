import { useState } from 'react'
import { activity, shiftDay, dayKey } from '@/services/records'
import type { Training } from '@/types'
import { ChevronLeft, ChevronRight } from 'lucide-react'
export function Heatmap({ records }: { records: Training[] }) {
  const today = new Date()
  const [offset, setOffset] = useState(0)
  const [hover, setHover] = useState('')
  const { days } = activity(records)
  const start = shiftDay(today, -((today.getDay() + 6) % 7) - 7 * 15 + 112 * offset)
  const end = shiftDay(start, 111)
  return (
    <section className="panel heat">
      <div className="flex items-center justify-between">
        <h3>训练日历</h3>
        <div className="flex">
          <button
            aria-label="前 16 周"
            className="icon-btn"
            onClick={() => {
              setOffset(offset - 1)
              setHover('')
            }}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="后 16 周"
            className="icon-btn disabled:opacity-30"
            disabled={!offset}
            onClick={() => {
              setOffset(offset + 1)
              setHover('')
            }}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <p className="note">
        {dayKey(start)} 至 {dayKey(end)}
      </p>
      <div className="calendar">
        {Array.from('一二三四五六日', (d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: 112 }, (_, i) => {
          const date = shiftDay(start, i),
            key = dayKey(date),
            n = days.get(key) ?? 0
          const label = key + ' · ' + n + ' 次'
          return (
            <button
              key={key}
              title={label}
              aria-label={label}
              onMouseEnter={() => setHover(label)}
              onFocus={() => setHover(label)}
              onClick={() => setHover(label)}
              disabled={date > today}
              data-intensity={Math.min(n, 4)}
            />
          )
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{hover || '选择日期查看次数'}</span>
        <span className="legend">
          少
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} data-intensity={n} />
          ))}
          多
        </span>
      </div>
    </section>
  )
}

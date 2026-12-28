import { useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { games, type Training, type Game } from '@/types'
import { score, comparable, description, metric, averageReaction } from '@/services/records'
import { dateText } from '@/utils/format'
export function Trend({ records, game }: { records: Training[]; game: Game }) {
  const latest = records.find((r) => r.game === game)
  const grouped = game !== 'schulte' && game !== 'stroop'
  const [timing, setTiming] = useState(false)
  const showTime = grouped && timing
  const primary = latest
    ? metric(latest)
    : {
        name: game === 'schulte' ? '完成时间' : game === 'aim' ? '命中数' : '正确率',
        unit: '%',
        lower: game === 'schulte',
      }
  const { name, unit, lower } = showTime
    ? { name: '平均反应时间', unit: 'ms', lower: true }
    : primary
  const data = records
    .filter((r) => r.game === game && (!grouped || !latest || comparable(latest, r)))
    .slice(0, 30)
    .reverse()
    .map((r, i) => {
      const value = showTime ? averageReaction(r) : score(r)
      return {
        i: i + 1,
        time: dateText(r.date),
        value: value === null ? null : Number(value.toFixed(showTime ? 0 : 2)),
      }
    })
  return (
    <section className="panel min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h3>
          {games[game]} · {name}趋势
        </h3>
        {grouped && latest && (
          <button
            className="py-2 text-sm font-semibold text-accent-foreground"
            onClick={() => setTiming(!showTime)}
          >
            查看{showTime ? primary.name : '平均反应时间'}
          </button>
        )}
      </div>
      <p className="note mt-1">
        {grouped && latest && description(latest) + ' · '}最近 30 次 · {name}
        {lower ? '越短' : '越高'}越好
      </p>
      {data.length ? (
        data.some((d) => d.value !== null) ? (
          <LinePlot data={data} unit={unit} name={name} />
        ) : (
          <p className="hint py-8">暂无正确响应</p>
        )
      ) : (
        <p className="hint py-8">完成训练后可查看趋势</p>
      )}
    </section>
  )
}
export function LinePlot({
  data,
  unit,
  name,
}: {
  data: { i: number; time: string; value: number | null }[]
  unit: string
  name: string
}) {
  return (
    <div className="mt-5 h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--line)" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="i"
            fontSize={12}
            stroke="var(--muted)"
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            width={53}
            fontSize={12}
            stroke="var(--muted)"
            unit={unit}
            domain={unit === '%' ? [0, 100] : [0, 'auto']}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              background: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
            labelFormatter={(_, payload) => payload[0]?.payload.time}
          />
          <Line
            dataKey="value"
            name={name}
            unit={unit}
            stroke="var(--green)"
            strokeWidth={2.5}
            dot={{ r: 4, fill: 'var(--surface)' }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

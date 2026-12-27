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
import { score } from '@/services/records'
import { dateText } from '@/utils/format'
export function Trend({ records, game }: { records: Training[]; game: Game }) {
  const grid = game === 'schulte'
  const data = records
    .filter((r) => r.game === game)
    .slice(0, 30)
    .reverse()
    .map((r, i) => ({ i: i + 1, time: dateText(r.date), value: Number(score(r).toFixed(2)) }))
  return (
    <section className="panel min-w-0">
      <h3>
        {games[game]} · {grid ? '完成时间' : '正确率'}趋势
      </h3>
      <p className="note mt-1">
        最近 30 次，按训练顺序排列 · {grid ? '用时越短越好' : '正确率越高越好'}
      </p>
      {data.length ? (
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
                unit={grid ? '秒' : '%'}
                domain={grid ? [0, 'auto'] : [0, 100]}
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
                name={grid ? '用时' : '正确率'}
                unit={grid ? '秒' : '%'}
                stroke="var(--green)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: 'var(--surface)' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="hint py-8">完成训练后可查看趋势</p>
      )}
    </section>
  )
}

import { Navigate, Link, useParams, useLocation } from 'react-router-dom'
import { useTraining } from '@/stores/useTraining'
import { games, type GridRecord, type StroopRecord } from '@/types'
import { summarize, palette } from '@/games/stroop/logic'
import { gridStats } from '@/games/schulte/logic'
import { comparable } from '@/services/records'
import { Trend } from '@/components/Trend'
import { Button } from '@/components/ui/button'
import { dateText, msText, percent, sec } from '@/utils/format'
import { mean } from '@/utils/math'
function Metrics({ values }: { values: Record<string, string | number> }) {
  return (
    <dl className="metrics">
      {Object.entries(values).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
function StroopResult({ record }: { record: StroopRecord }) {
  const s = summarize(record.answers)
  return (
    <>
      <Metrics
        values={{
          总答题数: s.total,
          正确: s.correct,
          错误: s.wrong,
          正确率: percent(s.accuracy),
          平均反应时间: msText(s.average),
          最快反应时间: msText(s.fastest),
          一致题平均: msText(s.same),
          不一致题平均: msText(s.different),
          斯特鲁普干扰效应: msText(s.effect),
        }}
      />
      <p className="note">
        反应时间只统计正确作答。干扰效应为不一致题平均耗时减去一致题平均耗时，样本不足时显示「—」。
      </p>
      <details>
        <summary>逐题明细</summary>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {['题号', '规则', '题目', '作答', '耗时'].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {record.answers.map((a, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{a.rule}</td>
                  <td>
                    <b style={{ color: palette[a.ink].color }}>{palette[a.word].name}</b>
                  </td>
                  <td>
                    {a.choice === null ? '超时' : palette[a.choice].name}
                    {a.correct ? ' ✓' : ' ×'}
                  </td>
                  <td>{msText(a.ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}
function GridResult({ record }: { record: GridRecord }) {
  const all = useTraining((s) => s.records)
  const prior = all.slice(all.indexOf(record) + 1).filter((r) => comparable(r, record))
  const best = prior.reduce((best, r) => Math.min(best, r.duration), record.duration)
  const average = mean(prior.map((r) => r.duration))
  const diff = average === null ? null : record.duration - average
  const stats = gridStats(record.clicks)
  return (
    <>
      <Metrics
        values={{
          完成时间: sec(record.duration),
          错误次数: stats.wrong,
          平均点击间隔: msText(stats.interval),
          历史最佳: sec(best),
          此前平均用时: average === null ? '—' : sec(average),
          对比此前平均:
            diff === null
              ? '首次训练'
              : Math.abs(diff) < 5
                ? '持平'
                : (diff > 0 ? '慢 ' : '快 ') + sec(Math.abs(diff)),
        }}
      />
      <p className="note">仅比较截至本次的同模式、同难度记录。平均点击间隔包含错误点击。</p>
      <Trend game="schulte" records={[record, ...prior]} />
    </>
  )
}
export default function Result() {
  const { id } = useParams()
  const r = useTraining((s) => s.records.find((r) => r.id === id))
  const { state } = useLocation()
  if (!r) return <Navigate to="/history" replace />
  return (
    <div className="stack settings">
      <section className="panel stack">
        <div>
          <p className="note">
            {state?.justFinished ? '训练完成' : '训练详情'} · {dateText(r.date)}
          </p>
          <h1 className="my-2">{games[r.game]}</h1>
          <p>
            {r.mode}模式 · {r.level} · {r.game === 'stroop' && !r.seconds ? '自由训练 · ' : ''}
            {sec(r.duration)}
          </p>
        </div>
        {r.game === 'stroop' ? <StroopResult record={r} /> : <GridResult record={r} />}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" asChild>
            <Link to="/history">查看记录</Link>
          </Button>
          <Button asChild>
            <Link state={{ replay: r.id }} to={'/train/' + r.game}>
              再次训练
            </Link>
          </Button>
        </div>
      </section>
      <p className="note text-center">成绩仅供个人训练参考</p>
    </div>
  )
}

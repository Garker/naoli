import type { AimRecord, ChoiceRecord, GoRecord, ReactionRecord } from '@/types'
import { aimStats } from '@/games/aim/logic'
import { goStats } from '@/games/gonogo/logic'
import { choiceStats, mapping } from '@/games/choice/logic'
import { bestRecords, comparable, metric, scoreText } from '@/services/records'
import { useTraining } from '@/stores/useTraining'
import { msText, percent, sec } from '@/utils/format'
import { Metrics } from './Metrics'
import { LinePlot, Trend } from './Trend'

function Details({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  return (
    <details>
      <summary>逐题明细</summary>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}

function ClickMap({ events }: { events: AimRecord['events'] }) {
  const columns = 16,
    rows = 10
  const cells = Array<number>(columns * rows).fill(0)
  for (const { point } of events) {
    if (!point) continue
    const x = Math.min(columns - 1, Math.floor(point.x * columns)),
      y = Math.min(rows - 1, Math.floor(point.y * rows))
    cells[y * columns + x]++
  }
  const max = Math.max(1, ...cells)
  return (
    <section>
      <h3>点击位置热力图</h3>
      <p className="note">按场地相对位置统计，含误点。颜色越深，点击越多。</p>
      <div
        className="click-map"
        role="img"
        aria-label={'点击位置热力图，最密集区域 ' + Math.max(...cells) + ' 次'}
        style={{ gridTemplateColumns: 'repeat(' + columns + ',1fr)' }}
      >
        {cells.map((n, i) => (
          <i key={i} title={n + ' 次'} data-intensity={Math.ceil((4 * n) / max)} />
        ))}
      </div>
    </section>
  )
}
function AimResult({ record: r }: { record: AimRecord }) {
  const s = aimStats(r.events)
  return (
    <>
      <Metrics
        values={{
          命中数量: s.hits,
          错误点击: s.misses,
          超时数量: s.timeouts,
          点击命中率: s.hits + s.misses ? percent(s.accuracy) : '—',
          平均反应时间: msText(s.average),
          最快反应时间: msText(s.fastest),
          总完成时间: sec(r.duration),
        }}
      />
      <p className="note">命中率按命中数除以总点击数计算，超时单独统计。反应时间只统计命中目标。</p>
      <section>
        <h3>反应时间趋势</h3>
        {s.times.length ? (
          <LinePlot
            data={s.times.map((t, i) => ({
              i: i + 1,
              time: '第 ' + (i + 1) + ' 次命中',
              value: Math.round(t),
            }))}
            name="反应时间"
            unit="ms"
          />
        ) : (
          <p className="note">本次没有命中目标</p>
        )}
      </section>
      <ClickMap events={r.events} />
      <Details
        headers={['目标', '结果', '目标出现后', '点击位置']}
        rows={r.events.map((e) => [
          e.index,
          e.outcome,
          msText(e.ms),
          e.point ? percent(e.point.x * 100) + ' / ' + percent(e.point.y * 100) : '—',
        ])}
      />
    </>
  )
}

function GoResult({ record: r }: { record: GoRecord }) {
  const s = goStats(r.answers)
  return (
    <>
      <Metrics
        values={{
          总正确率: percent(s.accuracy),
          'Go 命中率': percent(s.hitRate),
          'No-Go 正确抑制率': percent(s.inhibitionRate),
          平均正确反应时间: msText(s.average),
          反应时间标准差: msText(s.deviation),
          提前响应: s.early,
          冲动错误: s.impulses,
          冲动错误率: percent(s.impulseRate),
          遗漏错误: s.omissions,
          遗漏错误率: percent(s.omissionRate),
        }}
      />
      <p className="note">
        反应时间仅统计正确响应的 Go 轮。遗漏率以 Go 轮数为分母，冲动率以 No-Go
        轮数为分母。提前响应单独记错，明细中显示等待时长。
      </p>
      <Details
        headers={['轮次', '预定刺激', '结果', '耗时']}
        rows={r.answers.map((a, i) => [i + 1, a.go ? 'Go' : 'No-Go', a.outcome, msText(a.ms)])}
      />
    </>
  )
}

function Distribution({ times }: { times: number[] }) {
  const step = Math.max(100, Math.ceil(((times.at(-1) ?? 0) + 1) / 600) * 100)
  const bins = Array.from(
    { length: 6 },
    (_, i) => times.filter((t) => t >= i * step && t < (i + 1) * step).length,
  )
  return (
    <section>
      <h3>正确反应时间分布</h3>
      {times.length ? (
        <div className="mt-3 grid gap-2">
          {bins.map((n, i) => (
            <div key={i} className="distribution">
              <span>
                {i * step}–{(i + 1) * step} ms
              </span>
              <div>
                <div style={{ width: (n * 100) / Math.max(...bins) + '%' }} />
              </div>
              <span>{n} 次</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="note">本次没有正确响应</p>
      )}
    </section>
  )
}
function ChoiceResult({ record: r }: { record: ChoiceRecord }) {
  const s = choiceStats(r.answers)
  const options = mapping(r)
  return (
    <>
      <Metrics
        values={{
          平均正确反应时间: msText(s.average),
          中位反应时间: msText(s.median),
          最快反应时间: msText(s.fastest),
          最慢反应时间: msText(s.slowest),
          正确率: percent(s.accuracy),
          错误次数: s.wrong,
          超时次数: s.timeouts,
        }}
      />
      <p className="note">
        反应时间只统计答对的轮次。错误次数仅统计错选，超时另计，二者均影响正确率。
      </p>
      <h3>各刺激平均反应时间</h3>
      <Metrics values={Object.fromEntries(options.map((o, i) => [o.name, msText(s.byType(i))]))} />
      <Distribution times={s.times} />
      <Details
        headers={['轮次', '刺激', '选择', '结果', '耗时']}
        rows={r.answers.map((a, i) => [
          i + 1,
          options[a.stimulus].name,
          a.choice === null ? '—' : options[a.choice].name,
          a.outcome,
          msText(a.ms),
        ])}
      />
    </>
  )
}
export function ReactionResult({ record }: { record: ReactionRecord }) {
  const records = useTraining((s) => s.records)
  const group = records.filter((r) => comparable(r, record))
  const [best] = bestRecords(group)
  return (
    <>
      {record.game === 'aim' ? (
        <AimResult record={record} />
      ) : record.game === 'gonogo' ? (
        <GoResult record={record} />
      ) : (
        <ChoiceResult record={record} />
      )}
      <div>
        <h3>
          历史最佳{metric(best).name} · {scoreText(best)}
        </h3>
        <p className="note">同模式、难度和训练规格共 {group.length} 次</p>
      </div>
      <Trend records={group} game={record.game} />
    </>
  )
}

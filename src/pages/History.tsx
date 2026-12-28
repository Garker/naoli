import { Link } from 'react-router-dom'
import { useState } from 'react'
import { games, gridLevels, stroopLevels, reactionLevels, type Game } from '@/types'
import { useTraining } from '@/stores/useTraining'
import {
  shiftDay,
  score,
  variant,
  bestRecords,
  metric,
  description,
  scoreText,
} from '@/services/records'
import { percent, sec } from '@/utils/format'
import { DataControls } from '@/components/DataControls'
import { Trend } from '@/components/Trend'
import { Heatmap } from '@/components/Heatmap'
import { Records } from '@/components/Records'
import { Button } from '@/components/ui/button'
export default function History() {
  const records = useTraining((s) => s.records)
  const [game, setGame] = useState<Game | ''>('')
  const [mode, setMode] = useState('')
  const [size, setSize] = useState('')
  const modes = [...new Set(records.filter((r) => r.game === game).map((r) => r.mode))]
  const sizes = [
    ...new Set(
      records
        .filter((r) => r.game === game && (!mode || r.mode === mode))
        .map(variant)
        .filter(Boolean),
    ),
  ]
  const [level, setLevel] = useState('')
  const [period, setPeriod] = useState('0')
  const [limit, setLimit] = useState(10)
  const from = period === '0' ? 0 : shiftDay(new Date(), 1 - Number(period)).setHours(0, 0, 0, 0)
  const filtered = records.filter(
    (r) =>
      (!game || r.game === game) &&
      (!level || r.level === level) &&
      (!mode || mode === r.mode) &&
      (!size || variant(r) === size) &&
      r.date >= from,
  )
  const levels =
    game === 'stroop'
      ? stroopLevels
      : game === 'schulte'
        ? gridLevels
        : game
          ? reactionLevels
          : [...new Set([...gridLevels, ...reactionLevels])]
  const best = bestRecords(filtered.filter((r) => r.game !== 'stroop' && r.game !== 'schulte'))
  const bestStroop = filtered
    .filter((r) => r.game === 'stroop')
    .reduce((best, r) => Math.max(best, score(r)), -1)
  const bestGrid = filtered
    .filter((r) => r.game === 'schulte')
    .reduce((best, r) => Math.min(best, r.duration), Infinity)
  return (
    <div className="stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>训练记录</h1>
        <DataControls />
      </div>
      <div className="filters">
        <select
          aria-label="游戏类型"
          value={game}
          onChange={(e) => {
            setGame(e.target.value as Game | '')
            setMode('')
            setSize('')
            setLevel('')
          }}
        >
          <option value="">全部游戏</option>
          {Object.entries(games).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        {modes.length > 1 && (
          <select
            aria-label="游戏模式"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value)
              setSize('')
            }}
          >
            <option value="">全部模式</option>
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        )}
        {sizes.length > 0 && (
          <select aria-label="训练规格" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">全部规格</option>
            {sizes.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
        <select aria-label="难度" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">全部难度</option>
          {levels.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select aria-label="时间范围" value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="0">全部时间</option>
          <option value="1">今天</option>
          {[7, 30, 90, 365].map((n) => (
            <option key={n} value={n}>
              近 {n} 天
            </option>
          ))}
        </select>
      </div>
      <div className="best">
        <span>
          训练次数 <b>{filtered.length}</b>
        </span>
        {(!game || game === 'stroop') && (
          <span>
            斯特鲁普最高正确率 <b>{bestStroop < 0 ? '—' : percent(bestStroop)}</b>
          </span>
        )}
        {(!game || game === 'schulte') && (
          <span>
            方格最快用时 <b>{isFinite(bestGrid) ? sec(bestGrid) : '—'}</b>
          </span>
        )}
        {game && best.length === 1 && (
          <span>
            最佳{metric(best[0]).name}
            <b>{scoreText(best[0])}</b>
          </span>
        )}
      </div>
      {best.length > 0 && (!game || best.length > 1) && (
        <details className="panel">
          <summary>反应训练最佳成绩 · 按模式和难度</summary>
          {best.map((r) => (
            <Link
              key={r.id}
              className="flex items-center gap-2 border-t py-3"
              to={'/record/' + r.id}
            >
              <div>
                {games[r.game]}
                <p className="note">{description(r)}</p>
              </div>
              <b className="ml-auto">{scoreText(r)}</b>
            </Link>
          ))}
        </details>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Heatmap records={filtered} />
        <Trend key={game} records={filtered} game={game || (filtered[0]?.game ?? 'stroop')} />
      </div>
      <h2>训练明细</h2>
      <Records records={filtered.slice(0, limit)} filtered={!!records.length} />
      {filtered.length > limit && (
        <Button variant="outline" onClick={() => setLimit(limit + 10)}>
          加载更多
        </Button>
      )}
    </div>
  )
}

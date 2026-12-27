import { useEffect, useEffectEvent, useState } from 'react'
import { useClock } from '@/hooks/useClock'
import { Session, type Controls } from '@/components/Session'
import { useTraining } from '@/stores/useTraining'
import { recordMeta } from '@/services/records'
import type { StroopConfig } from '@/types'
import { counts, palette, questionLimit, StroopRound } from './logic'
import { beep } from '@/utils/audio'
import { mmss, percent } from '@/utils/format'
export function StroopPlay({ config, ...controls }: Controls & { config: StroopConfig }) {
  const [round] = useState(() => new StroopRound(config))
  const [q, setQ] = useState(round.question)
  const sound = useTraining((s) => s.prefs.sound)
  const hard = config.level === '困难'
  const limit = config.seconds * 1000
  const colors = palette.slice(0, counts[config.level])
  function finish(duration: number) {
    if (timer.clock.phase !== 'running') return
    timer.clock.finish(performance.now())
    controls.complete({ ...config, answers: round.answers, ...recordMeta(duration) })
  }
  function advance(ms: number, choice?: number) {
    const { finished, entry } = round.step(ms, choice)
    if (entry) {
      beep(entry.correct, sound)
      setQ(round.question)
    }
    if (finished) finish(round.limit)
  }
  const timer = useClock(advance)
  function choose(index: number) {
    const current = timer.clock.read(performance.now())
    if (timer.view.phase === 'running' && current.phase === 'running') advance(current.ms, index)
  }
  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
    const index = Number(e.key) - 1
    if (index >= 0 && index < colors.length) choose(index)
  })
  useEffect(() => {
    function key(e: KeyboardEvent) {
      handleKey(e)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const { ms } = timer.view
  const total = round.answers.length
  const hits = round.hits
  const last = round.answers.at(-1)
  const feedback = !last ? '' : last.correct ? '正确' : last.choice === null ? '超时' : '错误'
  function endFree() {
    if (total) finish(timer.clock.read(performance.now()).ms)
    else controls.exit()
  }
  return (
    <Session config={config} timer={timer} {...controls} finish={!limit ? endFree : undefined}>
      <div className="meters">
        <div>
          {limit ? '剩余时间' : '已用时间'}
          <b>{mmss(limit ? Math.ceil((limit - ms) / 1000) : Math.floor(ms / 1000))}</b>
        </div>
        <div>
          正确<b>{hits}</b>
        </div>
        <div>
          错误<b>{total - hits}</b>
        </div>
        <div>
          正确率<b>{total ? percent((hits / total) * 100) : '—'}</b>
        </div>
      </div>
      <div className="stimulus">
        <h2>{q.rule === '颜色' ? '选择字体颜色' : '选择文字含义'}</h2>
        <div
          className={q.ink === 1 ? 'word yellow' : 'word'}
          style={{ color: palette[q.ink].color }}
        >
          {palette[q.word].name}
        </div>
        {hard && (
          <progress
            max={questionLimit}
            value={Math.max(0, questionLimit - (ms - round.since))}
            aria-label="本题剩余时间"
          />
        )}
        <div
          role="status"
          key={total}
          className={'feedback ' + (feedback === '正确' ? 'good' : 'bad')}
        >
          {feedback}
        </div>
      </div>
      <div className="answers">
        {colors.map(({ name, color }, i) => (
          <button key={name} onClick={() => choose(i)}>
            <i style={{ background: color }} />
            {name}
            <kbd>{i + 1}</kbd>
          </button>
        ))}
      </div>
      <p className="hint">点击选项或按对应数字键作答</p>
    </Session>
  )
}

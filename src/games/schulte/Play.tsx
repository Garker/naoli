import { useRef, useState } from 'react'
import { useTraining } from '@/stores/useTraining'
import { Session, type Controls } from '@/components/Session'
import { useClock } from '@/hooks/useClock'
import type { Click, GridConfig } from '@/types'
import { beep } from '@/utils/audio'
import { createGrid, gridStep, sizeOf, targetFor } from './logic'
import { recordMeta } from '@/services/records'
import { sec } from '@/utils/format'
export function SchultePlay({ config, ...controls }: Controls & { config: GridConfig }) {
  const [grid] = useState(() => createGrid(config.level))
  const [done, setDone] = useState(0)
  const [wrong, setWrong] = useState(0)
  const clicks = useRef<Click[]>([])
  const sound = useTraining((s) => s.prefs.sound)
  const timer = useClock()
  const reverse = config.mode === '倒序'
  const target = targetFor(config, done)
  const latest = clicks.current.at(-1)
  function select(number: number) {
    const now = performance.now()
    const { phase, ms } = timer.clock.read(now)
    if (phase !== 'running') return
    const result = gridStep(config, done, number, ms)
    clicks.current.push(result.click)
    beep(result.click.correct, sound)
    if (result.click.correct) setDone(result.done)
    else setWrong((w) => w + 1)
    if (result.done === grid.length) {
      controls.complete({
        ...config,
        ...recordMeta(timer.clock.finish(now)),
        clicks: clicks.current,
      })
    }
  }
  return (
    <Session config={config} timer={timer} {...controls}>
      <div className="meters">
        {config.mode !== '练习' && (
          <div>
            已用时间<b>{sec(timer.view.ms)}</b>
          </div>
        )}
        <div>
          当前目标<b className="text-accent-foreground">{target}</b>
        </div>
        <div>
          完成进度
          <b>
            {done}/{grid.length}
          </b>
        </div>
        <div>
          错误<b>{wrong}</b>
        </div>
      </div>
      <div
        className="board"
        style={{ gridTemplateColumns: 'repeat(' + sizeOf(config.level) + ',1fr)' }}
      >
        {grid.map((n) => {
          const completed = reverse ? n > target : n < target
          const hidden = completed && config.mode === '隐藏'
          const error =
            latest && !latest.correct && latest.number === n && timer.view.ms - latest.at < 360
          return (
            <button
              key={n}
              className={error ? 'miss' : completed ? 'hit' : ''}
              disabled={hidden}
              onClick={() => select(n)}
            >
              {hidden ? '' : n}
            </button>
          )
        })}
      </div>
      <p className="hint">{reverse ? '从大到小' : '从小到大'}依次点击数字</p>
    </Session>
  )
}

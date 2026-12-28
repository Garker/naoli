import { useState, type PointerEvent } from 'react'
import { Session, type Controls } from '@/components/Session'
import { useGame } from '@/hooks/useGame'
import { recordMeta } from '@/services/records'
import { useTraining } from '@/stores/useTraining'
import type { AimConfig, Point } from '@/types'
import { beep } from '@/utils/audio'
import { mmss, percent, sec } from '@/utils/format'
import { rate } from '../trials'
import { AimRound, aimSettings, type AimInput } from './logic'

const position = ({ x, y }: Point) => ({ left: x * 100 + '%', top: y * 100 + '%' })
export function AimPlay({ config, ...controls }: Controls & { config: AimConfig }) {
  const [round] = useState(() => new AimRound(config))
  const sound = useTraining((s) => s.prefs.sound)
  const { timer, respond } = useGame<AimInput>(
    round,
    (duration) => controls.complete({ ...config, ...recordMeta(duration), events: round.events }),
    () => {
      const outcome = round.events.at(-1)?.outcome
      if (outcome === '命中' || outcome === '误点') beep(outcome === '命中', sound)
    },
  )
  const { target, hits, misses, streak, timeouts, lifetime } = round
  const ms = timer.view.ms
  const last = round.events.at(-1)
  function click(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    const area = e.currentTarget.getBoundingClientRect()
    const diameter = e.currentTarget.querySelector('.aim-target')?.getBoundingClientRect().width
    if (!diameter) return
    const point = {
      x: (e.clientX - area.left) / area.width,
      y: (e.clientY - area.top) / area.height,
    }
    respond({ point, width: area.width, height: area.height, diameter })
  }
  return (
    <Session config={config} timer={timer} {...controls}>
      <div className="meters">
        <div>
          命中
          <b>
            {hits}
            {config.mode === '数量' && '/' + config.count}
          </b>
        </div>
        <div>
          {config.mode === '限时' ? '剩余时间' : '已用时间'}
          <b>
            {mmss(
              config.mode === '限时' ? Math.ceil((round.limit - ms) / 1000) : Math.floor(ms / 1000),
            )}
          </b>
        </div>
        <div>
          命中率<b>{hits + misses ? percent(rate(hits, hits + misses)) : '—'}</b>
        </div>
        <div>
          {config.mode === '生存' ? '连续漏掉' : '超时'}
          <b>{config.mode === '生存' ? streak + '/3' : timeouts}</b>
        </div>
      </div>
      <div className="aim-area" onPointerDown={click} aria-label="目标点击区">
        {round.phase === 'stimulus' && (
          <div
            role="img"
            aria-label="圆形目标"
            className="aim-target"
            data-size={aimSettings[config.level].size}
            style={position(target)}
          />
        )}
        {last?.point && ms - last.at < 270 && (
          <span
            key={round.events.length}
            className={'aim-flash ' + (last.outcome === '命中' ? 'good' : 'bad')}
            style={position(last.point)}
          >
            {last.outcome === '命中' ? '✓' : '×'}
          </span>
        )}
      </div>
      <div className="hint">
        误点 {misses} 次 ·{' '}
        {Number.isFinite(lifetime)
          ? '目标剩余 ' + sec(Math.min(lifetime, Math.max(0, round.since + lifetime - ms)))
          : '点击圆形目标'}
      </div>
    </Session>
  )
}

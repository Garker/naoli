import { useState } from 'react'
import { Session, type Controls } from '@/components/Session'
import { useGame, useGameKey } from '@/hooks/useGame'
import { recordMeta } from '@/services/records'
import { useTraining } from '@/stores/useTraining'
import type { GoConfig } from '@/types'
import { beep } from '@/utils/audio'
import { GoRound } from './logic'

const hints = {
  命中: '正确，看到圆形就响应',
  正确抑制: '正确，三角形不用按',
  冲动: '看到三角形要保持不动',
  遗漏: '看到圆形请及时响应',
  提前: '请等图形出现后再响应',
}
export function GoPlay({
  config,
  practice,
  ...controls
}: Controls & { config: GoConfig; practice: boolean }) {
  const [round] = useState(() => new GoRound(config, practice))
  const sound = useTraining((s) => s.prefs.sound)
  const { timer, respond } = useGame<number>(
    round,
    (duration) => controls.complete({ ...config, ...recordMeta(duration), answers: round.answers }),
    () => {
      if (practice) beep(round.answers.at(-1)?.outcome === '命中', sound)
    },
  )
  useGameKey(timer.view.phase === 'running', (key) => {
    if (key !== ' ') return false
    respond(1)
    return true
  })
  const { answers, phase, total, go } = round
  const last = answers.at(-1)
  return (
    <Session config={config} timer={timer} practice={practice} {...controls}>
      <div className="meters">
        <div>
          当前轮数
          <b>
            {round.current}/{total}
          </b>
        </div>
        <div>
          响应时限<b>{round.limit} ms</b>
        </div>
      </div>
      <button
        className="go-area"
        aria-label="点击响应"
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) respond(1)
        }}
      >
        {phase === 'stimulus' ? (
          <span
            role="img"
            aria-label={go ? '绿色圆形' : '红色三角形'}
            className={go ? 'go-circle' : 'no-triangle'}
          />
        ) : practice && phase === 'feedback' && last ? (
          <strong>{hints[last.outcome]}</strong>
        ) : (
          <span className="fixation">+</span>
        )}
      </button>
      <p className="hint">圆形点击或按空格 · 三角形不操作</p>
    </Session>
  )
}

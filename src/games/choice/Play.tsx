import { useState } from 'react'
import { Circle, Triangle, Square, Diamond, Star, Heart, Cross, Pentagon } from 'lucide-react'
import { Session, type Controls } from '@/components/Session'
import { useGame, useGameKey } from '@/hooks/useGame'
import { recordMeta } from '@/services/records'
import { useTraining } from '@/stores/useTraining'
import type { ChoiceConfig } from '@/types'
import { beep } from '@/utils/audio'
import { percent, sec } from '@/utils/format'
import { rate } from '../trials'
import { ChoiceRound, mapping, type Option } from './logic'

const shapes = [Circle, Triangle, Square, Diamond, Star, Heart, Cross, Pentagon]
function SymbolView({ option }: { option: Option }) {
  if (option.color) return <i className="choice-color" style={{ background: option.color }} />
  if (option.key.startsWith('Arrow')) return <span>{option.symbol}</span>
  if (option.shape !== undefined) {
    const Shape = shapes[option.shape]
    return <Shape size="1em" strokeWidth={1} fill="currentColor" />
  }
  return <span>{option.name}</span>
}
function Label({ option }: { option: Option }) {
  return (
    <>
      <SymbolView option={option} />
      {option.color && option.name}
      {option.key !== option.name && (
        <kbd>{option.key.startsWith('Arrow') ? option.name + '键' : option.key}</kbd>
      )}
    </>
  )
}
export function ChoiceMap({ config }: { config: ChoiceConfig }) {
  return (
    <div>
      <p className="note mb-2">
        {config.mode === '方向'
          ? '按对应方向键'
          : config.mode === '数字'
            ? '按相同数字键'
            : '按右侧数字键'}
        ，或点击对应选项
      </p>
      <div className="choice-options">
        {mapping(config).map((o) => (
          <div key={o.key}>
            <Label option={o} />
          </div>
        ))}
      </div>
    </div>
  )
}
export function ChoicePlay({
  config,
  practice,
  ...controls
}: Controls & { config: ChoiceConfig; practice: boolean }) {
  const [round] = useState(() => new ChoiceRound(config, practice))
  const sound = useTraining((s) => s.prefs.sound)
  const { timer, respond } = useGame<number>(
    round,
    (duration) => controls.complete({ ...config, ...recordMeta(duration), answers: round.answers }),
    () => beep(round.answers.at(-1)?.outcome === '正确', sound),
  )
  const { options, phase, answers, limit } = round
  useGameKey(timer.view.phase === 'running', (key) => {
    const index = options.findIndex((o) => o.key === key)
    if (index < 0) return false
    respond(index)
    return true
  })
  const remaining =
    phase === 'feedback'
      ? 0
      : phase === 'stimulus'
        ? Math.min(limit, Math.max(0, round.since + limit - timer.view.ms))
        : limit
  const last = answers.at(-1)
  const option = options[round.stimulus]
  return (
    <Session config={config} timer={timer} practice={practice} {...controls}>
      <div className="meters">
        <div>
          当前轮数
          <b>
            {round.current}/{round.total}
          </b>
        </div>
        <div>
          正确率
          <b>
            {answers.length
              ? percent(rate(answers.filter((a) => a.outcome === '正确').length, answers.length))
              : '—'}
          </b>
        </div>
        <div>
          剩余时间<b>{sec(remaining)}</b>
        </div>
      </div>
      <div className="choice-stage">
        {phase === 'stimulus' && option ? (
          <div className="choice-symbol" role="img" aria-label={option.name}>
            <SymbolView option={option} />
          </div>
        ) : phase === 'feedback' && last ? (
          <strong className={last.outcome === '正确' ? 'good' : 'bad'}>
            {last.outcome}
            {practice && last.outcome !== '正确' && ' · 应选' + options[last.stimulus].name}
          </strong>
        ) : (
          <span className="fixation">+</span>
        )}
      </div>
      <progress max={limit} value={remaining} aria-label="本题剩余时间" />
      <div className="choice-options">
        {options.map((o, i) => (
          <button
            key={o.key}
            aria-label={o.name}
            onPointerDown={(e) => {
              if (e.button === 0 && e.isPrimary) respond(i)
            }}
          >
            <Label option={o} />
          </button>
        ))}
      </div>
      <p className="hint">点击匹配的选项或按对应{config.mode === '方向' ? '方向' : '数字'}键</p>
    </Session>
  )
}

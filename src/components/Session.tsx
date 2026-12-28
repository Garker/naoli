import type { ReactNode } from 'react'
import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { games, type Config, type Training } from '@/types'
import { Sound } from '@/layouts/Layout'
import type { useClock } from '@/hooks/useClock'
import { Button } from './ui/button'
import { Fullscreen } from './Fullscreen'
export type Controls = {
  restart: () => void
  exit: () => void
  complete: (record: Training) => void
}
type Props = Pick<Controls, 'restart' | 'exit'> & {
  config: Config
  timer: ReturnType<typeof useClock>
  children: ReactNode
  practice?: boolean
  finish?: () => void
}
export function Session({ config, timer, children, restart, exit, finish, practice }: Props) {
  const {
    view: { phase, count },
    pause,
    resume,
  } = timer
  const grid = config.game === 'schulte'
  const restartLabel = grid ? '重新生成' : '重新开始'
  return (
    <main className="session">
      <div className="toolbar">
        <button onClick={exit} className="icon-btn" title="退出训练" aria-label="退出训练">
          <X size={21} />
        </button>
        <span>
          {games[config.game]}{' '}
          <small>{practice ? '练习 · 不计分' : config.mode + '模式 · ' + config.level}</small>
        </span>
        <div className="flex">
          <Sound />
          <button
            title={restartLabel}
            aria-label={restartLabel}
            className="icon-btn"
            onClick={restart}
          >
            <RotateCcw size={19} />
          </button>
          <button title="暂停训练" aria-label="暂停训练" className="icon-btn" onClick={pause}>
            <Pause size={20} />
          </button>
        </div>
      </div>
      {phase === 'countdown' && (
        <div className="center-stage" role="status">
          <p>准备开始</p>
          <b key={count} className="count">
            {count}
          </b>
        </div>
      )}
      {phase === 'paused' && (
        <div className="center-stage">
          <h1>训练已暂停</h1>
          <p>暂停期间不计时</p>
          <Button autoFocus onClick={resume}>
            <Play />
            继续训练
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={restart}>
              {restartLabel}
            </Button>
            <Button variant="outline" onClick={exit}>
              退出训练
            </Button>
          </div>
          <Fullscreen />
        </div>
      )}
      {phase === 'running' && (
        <>
          {children}
          {finish && (
            <Button className="mx-auto mt-6 flex" variant="outline" onClick={finish}>
              结束训练
            </Button>
          )}
        </>
      )}
    </main>
  )
}

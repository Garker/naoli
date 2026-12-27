import { useState } from 'react'
import { useLocation, useParams, Navigate, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Play } from 'lucide-react'
import {
  games,
  gridModes,
  stroopModes,
  gridLevels,
  stroopLevels,
  type Training,
  type Config,
} from '@/types'
import { StroopPlay } from '@/games/stroop/Play'
import { SchultePlay } from '@/games/schulte/Play'
import { sizeOf } from '@/games/schulte/logic'
import { counts } from '@/games/stroop/logic'
import { useTraining } from '@/stores/useTraining'
import { enableSound } from '@/utils/audio'
import { Options } from '@/components/Options'
import { Button } from '@/components/ui/button'
import { Sound } from '@/layouts/Layout'
import { Rules } from '@/components/Rules'
export default function Train() {
  const { game } = useParams()
  const { state } = useLocation()
  const { prefs, save, records } = useTraining()
  const navigate = useNavigate()
  const [config, configure] = useState<Config>(() => {
    const replay = records.find((r) => r.id === state?.replay && r.game === game)
    if (replay) {
      const { game, mode, level } = replay
      return game === 'stroop'
        ? { game, mode, level, seconds: replay.seconds }
        : { game, mode, level }
    }
    return game === 'stroop'
      ? { game: 'stroop', level: prefs.stroop, mode: '颜色', seconds: 60 }
      : { game: 'schulte', level: prefs.schulte, mode: '正序' }
  })
  const [round, setRound] = useState(0)
  if (game !== 'stroop' && game !== 'schulte') return <Navigate to="/" replace />
  function restart() {
    enableSound()
    setRound((v) => v + 1)
  }
  function complete(record: Training) {
    save(record)
    navigate('/record/' + record.id, { replace: true, state: { justFinished: true } })
  }
  const controls = { restart, exit: () => setRound(0), complete }
  if (round)
    return config.game === 'stroop' ? (
      <StroopPlay key={round} config={config} {...controls} />
    ) : (
      <SchultePlay key={round} config={config} {...controls} />
    )
  return (
    <main className={'narrow ' + game}>
      <div className="toolbar">
        <Link to="/" className="inline-flex items-center gap-2">
          <ArrowLeft size={18} />
          返回首页
        </Link>
        <Sound />
      </div>
      <section className="panel setup">
        <div className="setup-title">
          <img src={import.meta.env.BASE_URL + game + '.svg'} width="88" alt="" />
          <h1>{games[game]}</h1>
        </div>
        <Rules game={game} />
        {config.game === 'stroop' ? (
          <>
            <Options
              label="游戏模式"
              options={stroopModes}
              value={config.mode}
              onChange={(mode) => configure({ ...config, mode })}
            />
            <Options
              label="训练难度"
              options={stroopLevels}
              value={config.level}
              format={(level) => level + ' · ' + counts[level] + ' 色'}
              onChange={(level) => configure({ ...config, level })}
            />
            <Options
              label="训练时长"
              options={['30', '60', '120', '0']}
              value={String(config.seconds)}
              format={(s) => (s === '0' ? '自由训练' : s + ' 秒')}
              onChange={(seconds) => configure({ ...config, seconds: Number(seconds) })}
            />
          </>
        ) : (
          <>
            <Options
              label="游戏模式"
              options={gridModes}
              value={config.mode}
              onChange={(mode) => configure({ ...config, mode })}
            />
            <Options
              label="训练难度"
              options={gridLevels}
              value={config.level}
              format={(l) => l + '\n' + sizeOf(l) + '×' + sizeOf(l)}
              onChange={(level) => configure({ ...config, level })}
            />
          </>
        )}
        <Button onClick={restart} className="w-full">
          <Play />
          开始训练
        </Button>
      </section>
    </main>
  )
}

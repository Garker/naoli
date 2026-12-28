import { useState, useEffect } from 'react'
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
import { Fullscreen } from '@/components/Fullscreen'
import { Rules } from '@/components/Rules'
import { AimPlay } from '@/games/aim/Play'
import { GoPlay } from '@/games/gonogo/Play'
import { ChoicePlay } from '@/games/choice/Play'
import { ReactionOptions } from '@/components/ReactionOptions'
import { score, metric } from '@/services/records'
import { percent } from '@/utils/format'

function replayConfig(r: Training): Config {
  const { game, level, mode } = r
  switch (game) {
    case 'stroop':
      return { game, level, mode, seconds: r.seconds }
    case 'choice':
      return { game, level, mode, rounds: r.rounds }
    case 'aim':
      if (r.mode === '数量') return { game, level, mode: r.mode, count: r.count }
      if (r.mode === '限时') return { game, level, mode: r.mode, seconds: r.seconds }
      return { game, level, mode: r.mode }
    case 'schulte':
      return { game, level, mode }
    case 'gonogo':
      return { game, level, mode }
  }
}
export default function Train() {
  const { game } = useParams()
  if (!game || !Object.hasOwn(games, game)) return <Navigate to="/" replace />
  return <TrainingPage key={game} game={game} />
}
function TrainingPage({ game }: { game: string }) {
  const { state } = useLocation()
  const { prefs, save, records } = useTraining()
  const navigate = useNavigate()
  const [config, configure] = useState<Config>(() => {
    const replay = records.find((r) => r.id === state?.replay && r.game === game)
    if (replay) return replayConfig(replay)
    if (game === 'aim') return { game, level: prefs.aim, mode: '数量', count: 20 }
    if (game === 'gonogo') return { game, level: prefs.gonogo, mode: '抑制' }
    if (game === 'choice') return { game, level: prefs.choice, mode: '方向', rounds: 20 }
    return game === 'stroop'
      ? { game: 'stroop', level: prefs.stroop, mode: '颜色', seconds: 60 }
      : { game: 'schulte', level: prefs.schulte, mode: '正序' }
  })
  const [{ phase, round }, setSession] = useState<{
    phase: 'idle' | 'practice' | 'test'
    round: number
  }>({ phase: 'idle', round: 0 })
  const practice = phase === 'practice'
  const [summary, setSummary] = useState('')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [phase, round])
  function start(isPractice: boolean) {
    enableSound()
    setSummary('')
    setSession({ phase: isPractice ? 'practice' : 'test', round: round + 1 })
  }
  function restart() {
    start(practice)
  }
  function exit() {
    setSession({ phase: 'idle', round })
  }
  function complete(record: Training) {
    if (practice) {
      setSummary('练习完成 · 正确率 ' + percent(score(record)) + ' · 未保存')
      exit()
      return
    }
    if (record.game === 'schulte' || record.game === 'stroop') save(record)
    else {
      const { name, unit } = metric(record)
      save({ ...record, score: { name, unit, value: score(record) } })
    }
    navigate('/record/' + record.id, { replace: true, state: { justFinished: true } })
  }
  const controls = { restart, exit, complete }
  if (phase !== 'idle') {
    if (config.game === 'aim') return <AimPlay key={round} config={config} {...controls} />
    if (config.game === 'gonogo')
      return <GoPlay key={round} config={config} practice={practice} {...controls} />
    if (config.game === 'choice')
      return <ChoicePlay key={round} config={config} practice={practice} {...controls} />
    return config.game === 'stroop' ? (
      <StroopPlay key={round} config={config} {...controls} />
    ) : (
      <SchultePlay key={round} config={config} {...controls} />
    )
  }
  return (
    <main className={'narrow ' + game}>
      <div className="toolbar">
        <Link to="/" className="inline-flex items-center gap-2">
          <ArrowLeft size={18} />
          返回首页
        </Link>
        <div className="flex gap-2">
          <Fullscreen />
          <Sound />
        </div>
      </div>
      <section className="panel setup">
        <div className="setup-title">
          <img src={import.meta.env.BASE_URL + game + '.svg'} width="88" alt="" />
          <h1>{games[config.game]}</h1>
        </div>
        {summary && (
          <strong role="status" className="good">
            {summary}
          </strong>
        )}
        <Rules game={config.game} />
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
        ) : config.game === 'schulte' ? (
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
        ) : (
          <ReactionOptions config={config} configure={configure} />
        )}
        <div className="flex gap-3">
          {(config.game === 'choice' || config.game === 'gonogo') && (
            <Button variant="outline" className="flex-1" onClick={() => start(true)}>
              先练习
            </Button>
          )}
          <Button onClick={() => start(false)} className="flex-1">
            <Play />
            开始训练
          </Button>
        </div>
      </section>
    </main>
  )
}

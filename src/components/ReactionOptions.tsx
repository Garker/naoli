import { aimModes, choiceModes, reactionLevels, type ReactionConfig } from '@/types'
import { aimSettings } from '@/games/aim/logic'
import { goSettings } from '@/games/gonogo/logic'
import { choiceSettings, mapping } from '@/games/choice/logic'
import { ChoiceMap } from '@/games/choice/Play'
import { Options } from './Options'

export function ReactionOptions({
  config,
  configure,
}: {
  config: ReactionConfig
  configure: (value: ReactionConfig) => void
}) {
  const { game, level } = config
  const aim = aimSettings[level],
    go = goSettings[level]
  return (
    <>
      {game === 'aim' && (
        <Options
          label="游戏模式"
          options={aimModes}
          value={config.mode}
          onChange={(mode) => {
            if (mode !== config.mode)
              configure(
                mode === '数量'
                  ? { game, level, mode, count: 20 }
                  : mode === '限时'
                    ? { game, level, mode, seconds: 30 }
                    : { game, level, mode },
              )
          }}
        />
      )}
      {game === 'choice' && (
        <Options
          label="游戏模式"
          options={choiceModes}
          value={config.mode}
          onChange={(mode) => configure({ ...config, mode })}
        />
      )}
      <Options
        label="训练难度"
        options={reactionLevels}
        value={level}
        onChange={(level) => configure({ ...config, level })}
      />
      {game === 'aim' && config.mode === '数量' && (
        <Options
          label="目标数量"
          options={[20, 30, 50] as const}
          value={config.count}
          format={(n) => n + ' 个'}
          onChange={(n) => configure({ ...config, count: n })}
        />
      )}
      {game === 'aim' && config.mode === '限时' && (
        <Options
          label="训练时长"
          options={[30, 60, 120] as const}
          value={config.seconds}
          format={(n) => n + ' 秒'}
          onChange={(n) => configure({ ...config, seconds: n })}
        />
      )}
      {game === 'choice' && (
        <Options
          label="测试轮数"
          options={[20, 50, 100] as const}
          value={config.rounds}
          format={(n) => n + ' 轮'}
          onChange={(n) => configure({ ...config, rounds: n })}
        />
      )}
      <div className="note">
        {game === 'aim' && (
          <p>
            {aim.size}目标 ·{' '}
            {config.mode === '生存'
              ? '初始 ' + aim.initial + ' 毫秒，每次缩短 5%，最短 260 毫秒'
              : Number.isFinite(aim.limit)
                ? '每个目标 ' + aim.limit + ' 毫秒'
                : '目标不限时'}
          </p>
        )}
        {game === 'gonogo' && (
          <p>
            共 {go.rounds} 轮 · 每轮 {go.limit} 毫秒 · 约 75% 为圆形
          </p>
        )}
        {game === 'choice' && (
          <p>
            {mapping(config).length} 个选项 · 每轮 {choiceSettings[level].limit} 毫秒
            {config.mode === '方向' ? ' · 最多四个方向' : ''}
          </p>
        )}
      </div>
      {game === 'choice' && <ChoiceMap config={config} />}
    </>
  )
}

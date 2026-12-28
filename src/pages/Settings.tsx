import { Options } from '@/components/Options'
import { AppSettings } from '@/components/AppSettings'
import { Switch } from '@/components/ui/switch'
import { DataControls } from '@/components/DataControls'
import { Rules } from '@/components/Rules'
import { themes, stroopLevels, gridLevels, games, reactionLevels } from '@/types'
import { useTraining } from '@/stores/useTraining'
const reactions = ['aim', 'gonogo', 'choice'] as const
export default function Settings() {
  const { prefs, update, records } = useTraining()
  return (
    <div className="settings stack">
      <h1>设置</h1>
      <AppSettings />
      <section className="panel stack">
        <h2>外观与音效</h2>
        <Options
          label="主题"
          options={themes}
          value={prefs.theme}
          onChange={(theme) => update({ theme })}
        />
        <label className="flex items-center justify-between">
          训练音效
          <Switch checked={prefs.sound} onCheckedChange={(sound) => update({ sound })} />
        </label>
      </section>
      <section className="panel stack">
        <h2>默认难度</h2>
        <Options
          label="斯特鲁普测试"
          options={stroopLevels}
          value={prefs.stroop}
          onChange={(stroop) => update({ stroop })}
        />
        <Options
          label="舒尔特方格"
          options={gridLevels}
          value={prefs.schulte}
          onChange={(schulte) => update({ schulte })}
        />
        {reactions.map((game) => (
          <Options
            key={game}
            label={games[game]}
            options={reactionLevels}
            value={prefs[game]}
            onChange={(level) => update({ [game]: level })}
          />
        ))}
      </section>
      <section className="panel stack">
        <h2>训练规则</h2>
        <details>
          <summary>斯特鲁普测试</summary>
          <Rules game="stroop" />
        </details>
        <details>
          <summary>舒尔特方格</summary>
          <Rules game="schulte" />
        </details>
        {reactions.map((game) => (
          <details key={game}>
            <summary>{games[game]}</summary>
            <Rules game={game} />
          </details>
        ))}
        <p className="note">窗口失去焦点会自动暂停。成绩仅供个人训练参考。</p>
      </section>
      <section className="panel stack">
        <h2>本地数据</h2>
        <p className="note">
          共 {records.length} 条记录，仅保存在当前浏览器中。清除浏览器数据前，请导出 JSON 备份。
        </p>
        <DataControls />
      </section>
    </div>
  )
}

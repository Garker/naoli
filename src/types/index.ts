export const games = {
  stroop: '斯特鲁普测试',
  schulte: '舒尔特方格',
  aim: '目标点击测试',
  gonogo: 'Go/No-Go 测试',
  choice: '选择反应测试',
}
export type Game = keyof typeof games
export const stroopLevels = ['简单', '普通', '困难'] as const
export const gridLevels = ['入门', '简单', '标准', '困难', '挑战'] as const
export const stroopModes = ['颜色', '文字', '混合'] as const
export const gridModes = ['正序', '倒序', '隐藏', '练习'] as const
export type StroopLevel = (typeof stroopLevels)[number]
export type GridLevel = (typeof gridLevels)[number]
export type StroopConfig = {
  game: 'stroop'
  level: StroopLevel
  mode: (typeof stroopModes)[number]
  seconds: number
}
export type GridConfig = { game: 'schulte'; level: GridLevel; mode: (typeof gridModes)[number] }
export const reactionLevels = ['简单', '普通', '困难', '专家'] as const
export type ReactionLevel = (typeof reactionLevels)[number]
export const aimModes = ['数量', '限时', '生存'] as const
export const choiceModes = ['方向', '数字', '颜色', '图形'] as const
export type AimConfig = { game: 'aim'; level: ReactionLevel } & (
  | { mode: '数量'; count: 20 | 30 | 50 }
  | { mode: '限时'; seconds: 30 | 60 | 120 }
  | { mode: '生存' }
)
export type GoConfig = { game: 'gonogo'; mode: '抑制'; level: ReactionLevel }
export type ChoiceConfig = {
  game: 'choice'
  mode: (typeof choiceModes)[number]
  level: ReactionLevel
  rounds: 20 | 50 | 100
}
export type ReactionConfig = AimConfig | GoConfig | ChoiceConfig
export type Config = StroopConfig | GridConfig | ReactionConfig
export type Point = { x: number; y: number }
export type AimEvent = { target: Point; index: number; ms: number; at: number } & (
  { outcome: '命中' | '误点'; point: Point } | { outcome: '超时'; point: null }
)
export type GoAnswer = {
  go: boolean
  outcome: '命中' | '正确抑制' | '冲动' | '遗漏' | '提前'
  ms: number
  wait: number
}
export type ChoiceAnswer = {
  stimulus: number
  choice: number | null
  ms: number
  outcome: '正确' | '错选' | '超时'
}
export type Question = { ink: number; word: number; rule: '颜色' | '文字' }
export type Answer = Question & { choice: number | null; ms: number; correct: boolean }
export type Click = { number: number; at: number; correct: boolean }
type Base = { id: string; date: number; duration: number }
export type StroopRecord = Base & StroopConfig & { answers: Answer[] }
export type GridRecord = Base & GridConfig & { clicks: Click[] }
export type AimRecord = Base & AimConfig & { events: AimEvent[] }
export type GoRecord = Base & GoConfig & { answers: GoAnswer[] }
export type ChoiceRecord = Base & ChoiceConfig & { answers: ChoiceAnswer[] }
export type ReactionRecord = (AimRecord | GoRecord | ChoiceRecord) & {
  score?: { name: string; value: number; unit: string }
}
export type Training = StroopRecord | GridRecord | ReactionRecord
export const themes = ['跟随系统', '亮色', '暗色'] as const
export type Preferences = {
  theme: (typeof themes)[number]
  sound: boolean
  stroop: StroopLevel
  schulte: GridLevel
  aim: ReactionLevel
  gonogo: ReactionLevel
  choice: ReactionLevel
}

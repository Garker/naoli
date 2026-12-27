export const games = { stroop: '斯特鲁普测试', schulte: '舒尔特方格' }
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
export type Config = StroopConfig | GridConfig
export type Question = { ink: number; word: number; rule: '颜色' | '文字' }
export type Answer = Question & { choice: number | null; ms: number; correct: boolean }
export type Click = { number: number; at: number; correct: boolean }
type Base = { id: string; date: number; duration: number }
export type StroopRecord = Base & StroopConfig & { answers: Answer[] }
export type GridRecord = Base & GridConfig & { clicks: Click[] }
export type Training = StroopRecord | GridRecord
export const themes = ['跟随系统', '亮色', '暗色'] as const
export type Preferences = {
  theme: (typeof themes)[number]
  sound: boolean
  stroop: StroopLevel
  schulte: GridLevel
}

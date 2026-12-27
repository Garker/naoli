import type { Game } from '@/types'
export function Rules({ game }: { game: Game }) {
  return (
    <div className="rules">
      {game === 'stroop' ? (
        <>
          <p>
            颜色模式选字的实际颜色，文字模式选字的含义。混合模式会随机切换，请看每题上方的提示。
          </p>
          <p>
            例如「<b className="text-blue-500">红</b>
            」用蓝色显示，颜色模式选蓝，文字模式选红。点击答案或按对应数字键作答。困难模式每题限时 3
            秒，超时记错。
          </p>
        </>
      ) : (
        <>
          <p>
            倒计时后按顺序点击数字。正序从 1
            开始，倒序从最大数开始。隐藏模式按正序，点对的数字会消失。
          </p>
          <p>点错会记录错误，目标不变。练习模式按正序进行，不限时且隐藏计时，完成后可查看用时。</p>
        </>
      )}
    </div>
  )
}

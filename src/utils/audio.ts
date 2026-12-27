let context: AudioContext | undefined

// 只在用户手势中解锁音频。浏览器禁用音频时保留视觉反馈。
export function enableSound() {
  if (!window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => undefined)
  } catch {
    context = undefined
  }
}
export function beep(correct: boolean, enabled: boolean) {
  if (!enabled || !context || context.state !== 'running') return
  const osc = context.createOscillator()
  const gain = context.createGain()
  const t = context.currentTime
  osc.frequency.value = correct ? 740 : 185
  gain.gain.setValueAtTime(0.055, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
  osc.connect(gain).connect(context.destination)
  osc.start(t)
  osc.stop(t + 0.15)
}

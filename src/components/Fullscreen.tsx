import { Maximize, Minimize } from 'lucide-react'
import { useEffect, useState } from 'react'

export function Fullscreen() {
  const [active, setActive] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const sync = () => setActive(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  if (!document.fullscreenEnabled || (!active && matchMedia('(display-mode: fullscreen)').matches))
    return null
  const Icon = active ? Minimize : Maximize
  const label = active ? '退出全屏' : '进入全屏'
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    } catch {
      window.alert('浏览器未允许切换全屏，请从主屏幕打开脑力小站。')
    }
  }
  return (
    <button className="icon-btn" title={label} aria-label={label} onClick={toggle}>
      <Icon size={19} />
    </button>
  )
}

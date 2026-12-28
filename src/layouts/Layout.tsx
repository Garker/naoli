import { Link, NavLink, Outlet } from 'react-router-dom'
import { Fullscreen } from '@/components/Fullscreen'
import {
  House,
  ChartNoAxesColumn,
  Settings,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Monitor,
  Check,
} from 'lucide-react'
import { DropdownMenu as Menu } from 'radix-ui'
import { themes } from '@/types'
import { useTraining } from '@/stores/useTraining'
const nav = [
  { to: '/', Icon: House, label: '首页' },
  { to: '/history', Icon: ChartNoAxesColumn, label: '训练记录' },
  { to: '/settings', Icon: Settings, label: '设置' },
]
const icons = { 亮色: Sun, 暗色: Moon, 跟随系统: Monitor }
export function Sound() {
  const { prefs, update } = useTraining()
  const Icon = prefs.sound ? Volume2 : VolumeX
  const title = prefs.sound ? '关闭音效' : '开启音效'
  return (
    <button
      title={title}
      aria-label={title}
      className="icon-btn"
      onClick={() => update({ sound: !prefs.sound })}
    >
      <Icon size={20} />
    </button>
  )
}
export function Layout() {
  const { prefs, update } = useTraining()
  const Icon = prefs.theme === '暗色' ? Moon : Sun
  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <Link className="brand" to="/">
            <img width="38" height="38" alt="" src={import.meta.env.BASE_URL + 'mark.svg'} />
            脑力小站
          </Link>
          <nav>
            {nav.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to}>
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2 justify-self-end">
            <Fullscreen />
            <Sound />
            <span className="mx-1 h-4 w-px bg-border" />
            <Menu.Root>
              <Menu.Trigger className="icon-btn" title="切换主题" aria-label="切换主题">
                <Icon size={21} />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content className="menu" align="end" sideOffset={8}>
                  {themes.map((item) => {
                    const Symbol = icons[item]
                    return (
                      <Menu.Item key={item} onSelect={() => update({ theme: item })}>
                        <Symbol size={17} />
                        {item}
                        {item === prefs.theme && <Check size={16} className="ml-auto" />}
                      </Menu.Item>
                    )
                  })}
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </header>
      <main className="wrap content">
        <Outlet />
      </main>
    </>
  )
}

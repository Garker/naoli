import { CloudCheck, Smartphone } from 'lucide-react'
import { prepareOffline, useAppStatus } from '@/services/pwa'
import { Button } from './ui/button'

const messages = {
  preparing: '正在下载离线资源，请保持联网…',
  ready: '已可离线训练，五项训练和历史记录都能在断网时使用。',
  failed: '离线资源下载失败，请检查网络和可用存储空间。',
  unsupported: '当前环境无法启用离线训练，请使用支持离线存储的浏览器访问 HTTPS 站点。',
}

export function AppSettings() {
  const { offline, installed, installPrompt } = useAppStatus()
  async function install() {
    useAppStatus.setState({ installPrompt: undefined })
    try {
      await installPrompt?.prompt()
    } catch {
      // 浏览器拒绝弹窗时仍可通过菜单安装。
    }
  }
  return (
    <section className="panel stack">
      <h2>主屏幕与离线训练</h2>
      <div className="flex items-center gap-3">
        <img src={import.meta.env.BASE_URL + 'mark.svg'} width="44" height="44" alt="" />
        <div>
          <strong>脑力小站</strong>
          <p className="note">{installed ? '已安装' : '从主屏幕打开，专心训练。'}</p>
        </div>
      </div>
      {!installed &&
        (installPrompt ? (
          <Button className="justify-self-start" onClick={install}>
            <Smartphone />
            添加到主屏幕
          </Button>
        ) : (
          <div className="note">
            <p>iPhone 或 iPad 在 Safari 中点「分享」→「添加到主屏幕」。</p>
            <p>安卓手机在浏览器菜单中点「安装应用」或「添加到主屏幕」。</p>
          </div>
        ))}
      <div className="flex items-center gap-2 border-t pt-4" role="status">
        {offline === 'ready' && (
          <CloudCheck size={20} className="shrink-0 text-accent-foreground" />
        )}
        <p className="note">{messages[offline]}</p>
        {offline === 'failed' && (
          <Button variant="outline" onClick={prepareOffline}>
            重试
          </Button>
        )}
      </div>
    </section>
  )
}

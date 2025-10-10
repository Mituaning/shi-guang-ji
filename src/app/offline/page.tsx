'use client'

import Link from 'next/link'
import { Compass, Home, RefreshCw, ShieldCheck, WifiOff } from 'lucide-react'

import '@/styles/auth.css'

import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'

const troubleshootingSteps = [
  '检查 Wi-Fi 或移动网络是否开启，并确认信号稳定。',
  '查看路由器或运营商状态，排除异常断网情况。',
  '尝试切换网络、重新连接或在其他热点环境下访问。',
]

const offlineTips = [
  '离线模式会暂存你刚刚编辑的内容，联网后系统会自动同步。',
  '如需及时掌握恢复进度，可以打开通知提醒，第一时间获知结果。',
  '断网期间依旧可以撰写日记、整理素材，数据将在恢复后统一上传。',
]

export default function OfflinePage() {
  const handleRefresh = () => {
    window.location.reload()
  }

  return (
    <GlassLayout
      preset="minimal"
      contentClassName="max-w-4xl pb-20 pt-24"
      header={
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
            Offline Mode
          </div>
          <h1 className="mt-6 text-3xl font-semibold text-gradient-primary md:text-4xl">网络连接已中断</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            目前处于离线状态，时光集会在本地暂存数据，请检查网络后再次尝试同步。
          </p>
        </div>
      }
      disableAnimations
    >
      <GlassSection
        title="当前状态"
        description="先确认网络环境，再继续你刚才的创作。"
        glassStrength="soft"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="rounded-2xl bg-white/12 p-4 text-primary shadow-[0_10px_40px_rgba(95,116,232,0.25)]">
              <WifiOff className="h-10 w-10" />
            </span>
            <div className="space-y-3 text-sm text-white/80">
              <p>
                时光集会在离线期间保留你最近的笔记与素材，确保创作不会遗失，网络恢复后系统会自动继续同步。
              </p>
              <p className="flex items-center gap-2 text-xs text-white/60">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                为保证安全，部分敏感操作会暂时锁定，恢复连接后即可继续。
              </p>
            </div>
          </div>
        </div>

        <ul className="grid gap-3 md:grid-cols-3">
          {troubleshootingSteps.map((step, index) => (
            <li
              key={step}
              className="glass-surface/secondary flex items-start gap-3 rounded-2xl border border-white/15 p-4"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs font-medium text-white">
                {index + 1}
              </span>
              <p className="text-sm text-white/80">{step}</p>
            </li>
          ))}
        </ul>
      </GlassSection>

      <GlassSection
        title="快速操作"
        description="联网后可以立即继续同步或返回主页。"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleRefresh} className="btn-gradient px-6">
              <RefreshCw className="mr-2 h-4 w-4" />
              重新检测
            </Button>
            <Button variant="outline" asChild>
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                返回首页
              </Link>
            </Button>
          </div>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {offlineTips.map((tip) => (
            <div key={tip} className="glass-surface/secondary rounded-2xl border border-white/12 p-5 text-sm text-white/80">
              {tip}
            </div>
          ))}
        </div>
      </GlassSection>

      <GlassSection
        title="快链导航"
        description="恢复联网后可直接开启以下页面。"
      >
        <div className="glass-surface flex flex-col gap-3 rounded-2xl border border-white/12 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3 text-sm text-white/80">
            <Compass className="mt-1 h-5 w-5 text-sky-300" />
            <p>
              继续记录、上传素材或查看统计数据，所有操作都会在网络恢复后自动同步与验证。
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <Button variant="secondary" asChild className="bg-white/10 text-white">
              <Link href="/dashboard">进入仪表盘</Link>
            </Button>
            <Button variant="secondary" asChild className="bg-white/10 text-white">
              <Link href="/media">打开媒体库</Link>
            </Button>
            <Button variant="secondary" asChild className="bg-white/10 text-white">
              <Link href="/diary">查看日记</Link>
            </Button>
          </div>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

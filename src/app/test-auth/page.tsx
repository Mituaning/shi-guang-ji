'use client'

import { Activity, LogOut, ShieldQuestion, User } from 'lucide-react'

import '@/styles/auth.css'

import { AuthGuard } from '@/components/auth/AuthGuard'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'

export default function TestAuthPage() {
  const { user, session, profile, loading, initialized, signOut } = useAuthStore()

  const statusItems = [
    { label: '初始化', value: initialized ? '已完成' : '进行中' },
    { label: '加载状态', value: loading ? '请求中' : '空闲' },
    { label: '登录状态', value: user ? '已登录' : '未登录' },
    { label: '会话状态', value: session ? '有效' : '暂无' },
    { label: '资料状态', value: profile ? '已加载' : '未加载' },
  ]

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <AuthGuard requireAuth>
      <GlassLayout
        preset="minimal"
        contentClassName="max-w-4xl pb-20 pt-24"
        header={
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
              Auth Debug
            </div>
            <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary md:text-4xl">
              <ShieldQuestion className="h-7 w-7 text-primary" />
              认证状态调试面板
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
              用于检查当前 Supabase 会话、用户资料与本地 store 状态，协助排查登录流程问题。
            </p>
          </div>
        }
        disableAnimations
      >
        <GlassSection title="基础状态" description="列出与认证流程相关的即时信息。" glassStrength="soft">
          <div className="grid gap-3 md:grid-cols-3">
            {statusItems.map((item) => (
              <div key={item.label} className="glass-surface/secondary rounded-2xl border border-white/10 p-5 text-sm text-white/80">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">{item.label}</p>
                <p className="mt-2 text-lg font-semibold text-gradient-primary">{item.value}</p>
              </div>
            ))}
          </div>
        </GlassSection>

        {user && (
          <GlassSection
            title="当前用户"
            description="来自 Supabase 会话的基础字段。"
          >
            <div className="glass-surface/secondary flex flex-col gap-3 rounded-2xl border border-white/10 p-5 text-sm text-white/80">
              <div className="flex items-center gap-3 text-base font-semibold text-gradient-primary">
                <User className="h-5 w-5" />
                {user.email}
              </div>
              <p>ID：{user.id}</p>
              <p>邮箱验证：{user.email_confirmed_at ? '已完成' : '未完成'}</p>
              <p>最近请求：{session?.expires_at ? new Date(session.expires_at * 1000).toLocaleString() : '—'}</p>
            </div>
          </GlassSection>
        )}

        {profile && (
          <GlassSection
            title="用户资料"
            description="从 profile store 读取的扩展字段。"
          >
            <div className="glass-surface/secondary grid gap-3 rounded-2xl border border-white/10 p-5 text-sm text-white/80 md:grid-cols-2">
              <div>
                <p className="text-xs text-white/60">用户名</p>
                <p className="mt-1 text-base font-semibold text-gradient-primary">{profile.username || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-white/60">头像地址</p>
                <p className="mt-1 break-all text-white/80">{profile.avatar_url || '—'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-xs text-white/60">个性签名</p>
                <p className="mt-1 text-white/80">{profile.bio || '暂无'}</p>
              </div>
            </div>
          </GlassSection>
        )}

        <GlassSection title="操作" description="若需要清理会话或重新登录，可在此快速执行。">
          <div className="glass-surface/secondary flex flex-col gap-3 rounded-2xl border border-white/10 p-6 text-sm text-white/75 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Activity className="mt-0.5 h-5 w-5 text-sky-300" />
              <p>
                点击下方按钮可清理当前认证状态并回到登录页，适用于测试不同账号或验证登出逻辑。
              </p>
            </div>
            <Button variant="outline" className="md:w-auto" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              退出登录
            </Button>
          </div>
        </GlassSection>

        <GlassSection title="温馨提示">
          <div className="glass-surface/secondary space-y-2 rounded-2xl border border-white/10 p-5 text-sm text-white/75">
            <p>・ 此页面仅供调试使用，请勿对外暴露链接。</p>
            <p>・ 若需与团队共享结果，可截图当前信息或复制用户/会话 ID。</p>
          </div>
        </GlassSection>
      </GlassLayout>
    </AuthGuard>
  )
}

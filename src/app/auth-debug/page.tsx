'use client'

import { useEffect, useMemo, useState } from 'react'
import { RefreshCw, ShieldAlert, ShieldCheck, Trash2, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'

import '@/styles/auth.css'

import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/authStore'

interface SessionInfo {
  user?: {
    id: string
    email?: string
  }
  expires_at?: number
}

export default function AuthDebugPage() {
  const authStore = useAuthStore()
  const router = useRouter()

  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true)
        setError(null)

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession()

        if (sessionError) {
          setError(`获取会话失败：${sessionError.message}`)
        }

        setSessionInfo(session)

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError) {
          console.error('获取用户失败:', userError)
        }

        console.log('Auth Debug 信息:', {
          session,
          user,
          authStore: {
            initialized: authStore.initialized,
            user: authStore.user,
            session: authStore.session,
            profile: authStore.profile,
            loading: authStore.loading,
          },
        })
      } catch (err) {
        console.error('认证检查异常:', err)
        setError(`认证检查异常：${String(err)}`)
      } finally {
        setLoading(false)
      }
    }

    void checkAuth()
  }, [authStore])

  const handleClearSession = async () => {
    try {
      await supabase.auth.signOut()

      if (typeof window !== 'undefined') {
        localStorage.clear()

        document.cookie
          .split(';')
          .forEach((c) => {
            document.cookie = c
              .replace(/^\s+/, '')
              .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`)
          })

        alert('会话已清除，请刷新页面后重新登录。')
        window.location.reload()
      }
    } catch (err) {
      console.error('清除会话失败:', err)
      alert(`清除会话失败：${String(err)}`)
    }
  }

  const handleForceLogin = () => {
    router.push('/emergency-login')
  }

  const handleRetryInit = async () => {
    try {
      setLoading(true)
      await authStore.initialize()
      alert('已重新初始化本地 Auth Store，即将刷新页面。')
      window.location.reload()
    } catch (err) {
      console.error('重新初始化失败:', err)
      alert(`重新初始化失败：${String(err)}`)
    } finally {
      setLoading(false)
    }
  }

  const authStoreStatus = useMemo(
    () => [
      { label: '已初始化', value: String(authStore.initialized), highlight: authStore.initialized },
      { label: '加载中', value: String(authStore.loading), highlight: authStore.loading },
      { label: '用户邮箱', value: authStore.user?.email ?? 'null' },
      { label: '资料用户名', value: authStore.profile?.username ?? 'null' },
    ],
    [authStore.initialized, authStore.loading, authStore.profile?.username, authStore.user?.email]
  )

  const storageEntries = useMemo(() => {
    if (typeof window === 'undefined') {
      return null
    }
    return Object.entries(localStorage)
  }, [])

  return (
    <GlassLayout
      preset="minimal"
      contentClassName="max-w-5xl pb-24 pt-24"
      header={
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
            Auth Debug Center
          </div>
          <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary md:text-4xl">
            <ShieldCheck className="h-8 w-8 text-primary" />
            认证调试工具
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            快速检查 Supabase 会话、本地 Auth Store 以及浏览器存储，辅助定位登录/鉴权问题。
          </p>
        </div>
      }
      disableAnimations
    >
      <GlassSection
        title="实时状态"
        description="查看初始化进度、用户资料以及 Supabase 会话信息。"
        glassStrength="soft"
      >
        {loading && (
          <div className="glass-surface/secondary flex items-center gap-3 rounded-2xl border border-white/15 p-4 text-sm text-white/75">
            <RefreshCw className="h-4 w-4 animate-spin" /> 正在检查认证状态…
          </div>
        )}

        {error && (
          <div className="glass-surface/secondary flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
            <AlertTriangle className="mt-0.5 h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-3 md:grid-cols-2">
          {authStoreStatus.map((item) => (
            <div
              key={item.label}
              className={cn(
                'glass-surface/secondary rounded-2xl border border-white/12 p-4 text-sm text-white/80',
                item.highlight && 'border-emerald-400/40'
              )}
            >
              <p className="text-xs text-white/60">{item.label}</p>
              <p className="mt-2 font-mono text-base text-white">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="glass-surface/secondary rounded-2xl border border-white/12 p-4 text-sm text-white/80">
          <p className="text-xs text-white/60">Supabase 会话</p>
          <div className="mt-2 space-y-1 font-mono">
            {sessionInfo ? (
              <>
                <div>user.id: {sessionInfo.user?.id ?? '—'}</div>
                <div>user.email: {sessionInfo.user?.email ?? '—'}</div>
                <div>
                  expires_at:
                  {' '}
                  {sessionInfo.expires_at
                    ? new Date(sessionInfo.expires_at * 1000).toLocaleString('zh-CN')
                    : 'N/A'}
                </div>
              </>
            ) : (
              <div>暂无有效会话</div>
            )}
          </div>
        </div>
      </GlassSection>

      <GlassSection
        title="localStorage 快照"
        description="记录当前浏览器中与认证相关的缓存信息。"
      >
        <div className="glass-surface/secondary max-h-56 overflow-auto rounded-2xl border border-white/12 p-4 text-sm text-white/75">
          {storageEntries === null ? (
            <div>服务端渲染阶段无法读取 localStorage。</div>
          ) : storageEntries.length === 0 ? (
            <div>localStorage 当前为空。</div>
          ) : (
            storageEntries.map(([key, value]) => (
              <div key={key} className="truncate">
                <span className="text-white/60">{key}:</span>{' '}
                {value.length > 80 ? `${value.slice(0, 80)}…` : value}
              </div>
            ))
          )}
        </div>
      </GlassSection>

      <GlassSection title="快捷操作" description="直接对会话、本地状态进行重置或跳转排查。">
        <div className="glass-surface/secondary flex flex-wrap gap-2 rounded-2xl border border-white/12 p-4">
          <Button onClick={handleClearSession} variant="destructive" className="gap-2">
            <Trash2 className="h-4 w-4" /> 清除所有会话
          </Button>
          <Button onClick={handleRetryInit} variant="secondary" className="gap-2 bg-white/10 text-white hover:bg-white/20">
            <RefreshCw className="h-4 w-4" /> 重新初始化
          </Button>
          <Button onClick={handleForceLogin} variant="secondary" className="gap-2 bg-white/10 text-white hover:bg-white/20">
            <ShieldAlert className="h-4 w-4" /> 跳转应急登录
          </Button>
          <Button onClick={() => router.push('/login')} variant="outline" className="gap-2">
            返回登录页
          </Button>
          <Button onClick={() => router.push('/dashboard')} variant="outline" className="gap-2">
            打开 Dashboard
          </Button>
        </div>
      </GlassSection>

      <GlassSection title="排查建议">
        <div className="glass-surface/secondary space-y-2 rounded-2xl border border-white/12 p-5 text-sm text-white/75">
          <p>1. 若出现长时间加载，请先点击“清除所有会话”，刷新后重新登录。</p>
          <p>2. 如果 Supabase 会话正常但 Auth Store 未初始化，可尝试“重新初始化”。</p>
          <p>3. 如仍无法排查问题，请配合浏览器控制台日志或后端审计记录进一步定位。</p>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

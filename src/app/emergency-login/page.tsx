'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Fingerprint, LogOut, RefreshCw } from 'lucide-react'

import '@/styles/auth.css'

import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'

export default function EmergencyLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

      if (signInError) {
        console.error('Emergency Login: sign in failed', signInError)
        setError(`登录失败：${signInError.message}`)
      } else {
        setMessage('登录成功，即将跳转到控制台…')
        setTimeout(() => {
          window.location.href = '/dashboard'
        }, 800)
      }
    } catch (err) {
      console.error('Emergency Login: unexpected error', err)
      setError('登录过程中出现异常，请稍后再试。')
    } finally {
      setLoading(false)
    }
  }

  const checkAuthStatus = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session) {
        setMessage(`当前已登录：${session.user.email}`)
      } else {
        setMessage('当前未登录，可以直接使用应急账号。')
      }
    } catch (err) {
      console.error('Emergency Login: status check error', err)
      setError('检查登录状态时出现异常。')
    }
  }

  const forceLogout = async () => {
    try {
      await supabase.auth.signOut()
      setMessage('已退出当前账号。')
      setEmail('')
      setPassword('')
    } catch (err) {
      console.error('Emergency Login: sign out error', err)
      setError('退出时出现异常，请稍后再试。')
    }
  }

  return (
    <GlassLayout
      preset="hero"
      contentClassName="max-w-3xl pb-20 pt-24"
      header={
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.4em] text-white/70">
            Emergency Access
          </div>
          <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary md:text-4xl">
            <Fingerprint className="h-8 w-8 text-primary" />
            应急登录通道
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            当标准登录流程不可用时，可通过此入口验证 Supabase 帐号，帮助排查认证模块或手动恢复访问权限。
          </p>
        </div>
      }
    >
      <GlassSection
        title="立即登录"
        description="使用管理员提供的备用账号与密码，登录后系统会自动跳转至控制台。"
        glassStrength="soft"
      >
        <form className="flex flex-col gap-4" onSubmit={handleLogin}>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="emergency-email" className="text-sm font-medium text-white/80">
                应急邮箱
              </label>
              <Input
                id="emergency-email"
                type="email"
                placeholder="请输入注册邮箱"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="auth-input"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="emergency-password" className="text-sm font-medium text-white/80">
                应急密码
              </label>
              <Input
                id="emergency-password"
                type="password"
                placeholder="请输入一次性密码"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="auth-input"
              />
            </div>
          </div>

          <Button type="submit" className="btn-gradient h-11" disabled={loading}>
            {loading && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
            确认登录
          </Button>
        </form>

        {(message || error) && (
          <div className="flex flex-col gap-3">
            {message && (
              <div className="glass-surface/secondary flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4" />
                <span>{message}</span>
              </div>
            )}
            {error && (
              <div className="glass-surface/secondary flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
                <AlertTriangle className="mt-0.5 h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}
      </GlassSection>

      <GlassSection
        title="辅助工具"
        description="如需排查会话异常或重复登录，可使用以下功能检查或重置状态。"
      >
        <div className="grid gap-3 md:grid-cols-3">
          <Button
            variant="secondary"
            type="button"
            onClick={checkAuthStatus}
            className="h-11 bg-white/10 text-white hover:bg-white/20"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            检查当前状态
          </Button>
          <Button
            variant="secondary"
            type="button"
            onClick={forceLogout}
            className="h-11 bg-white/10 text-white hover:bg-white/20"
          >
            <LogOut className="mr-2 h-4 w-4" />
            强制退出
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
            className="h-11"
          >
            打开 Supabase 控制台
          </Button>
        </div>
      </GlassSection>

      <GlassSection
        title="使用说明"
        description="此页面直接调用 Supabase SDK，操作会即时影响后端会话状态。"
      >
        <div className="glass-surface/secondary space-y-2 rounded-2xl border border-white/10 p-5 text-sm text-white/75">
          <p>・ 登录成功后将自动跳转仪表盘，如需其他页面可在完成验证后手动进入。</p>
          <p>・ 建议在完成排查后立即点击“强制退出”，避免会话残留。</p>
          <p>・ 若仍无法登录，请联系团队成员重置密码或查看实时日志。</p>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

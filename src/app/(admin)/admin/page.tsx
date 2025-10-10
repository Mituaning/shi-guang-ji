'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ShieldCheck,
  Users,
  UserCog,
  RefreshCw,
} from 'lucide-react'

import '@/styles/auth.css'

import { AuthGuard } from '@/components/auth/AuthGuard'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { isAdminUser } from '@/lib/security/rbac'
import { useAuthStore } from '@/stores/authStore'

interface AuditLog {
  id: string
  created_at: string
  event_type: string
  user_id: string | null
  ip: string | null
  success: boolean
}

interface ManagedUser {
  id: string
  email: string
  role: string
}

export default function AdminPage() {
  const { user, initialized, loading } = useAuthStore()
  const isAdmin = useMemo(() => isAdminUser(user), [user])

  const [busy, setBusy] = useState(false)
  const [loadingData, setLoadingData] = useState(false)
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [logs, setLogs] = useState<AuditLog[]>([])

  const loadDashboardData = async () => {
    setLoadingData(true)
    try {
      const [logsRes, usersRes] = await Promise.all([
        fetch('/api/admin/audit-logs?limit=50'),
        fetch('/api/admin/users?page=1&per_page=20'),
      ])

      const logsJson = await logsRes.json().catch(() => ({ items: [] }))
      const usersJson = await usersRes.json().catch(() => ({ users: [] }))

      setLogs(Array.isArray(logsJson.items) ? logsJson.items : [])
      setUsers(Array.isArray(usersJson.users) ? usersJson.users : [])
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    if (!initialized || loading || !isAdmin) return
    void loadDashboardData()
  }, [initialized, loading, isAdmin])

  const toggleRole = async (id: string, role: string) => {
    setBusy(true)
    try {
      const nextRole = role === 'admin' ? 'user' : 'admin'
      const res = await fetch(`/api/admin/users/${id}/role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      })
      if (!res.ok) return
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role: nextRole } : u)))
    } finally {
      setBusy(false)
    }
  }

  const stats = [
    {
      label: '总用户数',
      value: users.length,
      gradient: 'from-sky-500 to-cyan-500',
      icon: Users,
    },
    {
      label: '管理员',
      value: users.filter((u) => u.role === 'admin').length,
      gradient: 'from-emerald-500 to-green-500',
      icon: ShieldCheck,
    },
    {
      label: '最新审计',
      value: logs.length,
      gradient: 'from-amber-500 to-orange-500',
      icon: Activity,
    },
  ]

  const getEventTypeDisplay = (eventType: string) => {
    const dictionary: Record<string, string> = {
      sign_up_success: '注册成功',
      sign_up_failed: '注册失败',
      login_success: '登录成功',
      login_failed: '登录失败',
      login_rate_limited: '登录限流',
      logout: '退出登录',
      role_changed: '角色变更',
    }
    return dictionary[eventType] ?? eventType
  }

  if (!initialized || loading) {
    return (
      <GlassLayout preset="minimal" disableAnimations contentClassName="max-w-xl pb-20 pt-24">
        <GlassSection glassStrength="soft">
          <div className="glass-surface/secondary flex items-center justify-center gap-3 rounded-2xl border border-white/15 p-6 text-sm text-white/80">
            <RefreshCw className="h-4 w-4 animate-spin" /> 正在读取认证状态…
          </div>
        </GlassSection>
      </GlassLayout>
    )
  }

  if (!isAdmin) {
    return (
      <GlassLayout preset="minimal" disableAnimations contentClassName="max-w-xl pb-20 pt-24">
        <GlassSection glassStrength="soft">
          <div className="glass-surface/secondary flex items-start gap-3 rounded-2xl border border-rose-400/40 bg-rose-500/10 p-6 text-sm text-rose-100">
            <AlertTriangle className="mt-0.5 h-5 w-5" />
            <span>当前账号没有管理员权限，如需访问请联系系统维护人员。</span>
          </div>
        </GlassSection>
      </GlassLayout>
    )
  }

  return (
    <AuthGuard requireAuth>
      <GlassLayout
        preset="dashboard"
        contentClassName="max-w-6xl pb-24 pt-24"
        header={
          <div className="max-w-5xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
              Admin Control Center
            </div>
            <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary md:text-4xl">
              <UserCog className="h-8 w-8 text-primary" />
              系统管理面板
            </h1>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground md:text-base">
              快速查看用户与审计日志，支持角色切换、状态刷新与安全排查。
            </p>
          </div>
        }
      >
        <GlassSection
          title="概览"
          description="系统核心指标，用于掌握整体运行情况。"
          actions={
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadDashboardData()}
              disabled={loadingData}
            >
              <RefreshCw className={cn('mr-2 h-4 w-4', loadingData && 'animate-spin')} /> 刷新数据
            </Button>
          }
          glassStrength="soft"
        >
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map((item) => (
              <div key={item.label} className="glass-surface rounded-3xl border border-white/15 p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/60">{item.label}</p>
                    <p className="text-3xl font-semibold text-gradient-primary">{item.value}</p>
                  </div>
                  <span
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-[0_10px_40px_rgba(94,109,241,0.25)]',
                      `from-white/30 to-white/5`
                    )}
                    aria-hidden
                  >
                    <item.icon className="h-6 w-6" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </GlassSection>

        <GlassSection
          title="用户管理"
          description="查看并调整用户角色，确保权限分配合理。"
        >
          <div className="glass-surface overflow-hidden rounded-3xl border border-white/15">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-sm text-white/80">
                <thead className="bg-white/5 text-left text-xs uppercase tracking-[0.3em] text-white/60">
                  <tr>
                    <th className="px-5 py-4">邮箱</th>
                    <th className="px-5 py-4">角色</th>
                    <th className="px-5 py-4">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td className="px-5 py-10 text-center" colSpan={3}>
                        暂无用户数据
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="border-t border-white/5">
                        <td className="px-5 py-4">
                          <div className="font-medium text-white">{u.email}</div>
                          <div className="text-xs text-white/60">{u.id.slice(0, 8)}...</div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
                              u.role === 'admin'
                                ? 'bg-emerald-500/15 text-emerald-200'
                                : 'bg-white/10 text-white/80'
                            )}
                          >
                            {u.role === 'admin' ? '管理员' : '普通用户'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="bg-white/10 text-white hover:bg-white/20"
                            disabled={busy}
                            onClick={() => void toggleRole(u.id, u.role)}
                          >
                            {busy ? '处理中…' : `切换为${u.role === 'admin' ? '普通用户' : '管理员'}`}
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </GlassSection>

        <GlassSection
          title="安全审计日志"
          description="最新 50 条登录与权限变更记录，帮助定位可疑操作。"
        >
          <div className="glass-surface overflow-hidden rounded-3xl border border-white/15">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-sm text-white/75">
                <thead className="bg-white/5 text-left text-xs uppercase tracking-[0.3em] text-white/60">
                  <tr>
                    <th className="px-5 py-4">时间</th>
                    <th className="px-5 py-4">类型</th>
                    <th className="px-5 py-4">用户 ID</th>
                    <th className="px-5 py-4">IP 地址</th>
                    <th className="px-5 py-4">结果</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td className="px-5 py-10 text-center" colSpan={5}>
                        暂无审计日志
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="border-t border-white/5">
                        <td className="px-5 py-4 text-xs md:text-sm">
                          {new Date(log.created_at).toLocaleString('zh-CN')}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
                              log.event_type.includes('success')
                                ? 'bg-emerald-500/15 text-emerald-200'
                                : log.event_type.includes('failed') || log.event_type.includes('rate_limited')
                                  ? 'bg-rose-500/15 text-rose-200'
                                  : 'bg-white/10 text-white/80'
                            )}
                          >
                            {getEventTypeDisplay(log.event_type)}
                          </span>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs md:text-sm">
                          {log.user_id ? `${log.user_id.slice(0, 8)}…` : '—'}
                        </td>
                        <td className="px-5 py-4 text-xs md:text-sm">{log.ip || '—'}</td>
                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2 py-1 text-xs font-medium',
                              log.success ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-200'
                            )}
                          >
                            {log.success ? '成功' : '失败'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </GlassSection>

        <GlassSection title="使用说明">
          <div className="glass-surface/secondary space-y-2 rounded-3xl border border-white/15 p-5 text-sm text-white/70">
            <p>・ 本面板调用 `/api/admin` 系列接口，请确保服务端已配置 RBAC 校验。</p>
            <p>・ 如果遇到数据拉取失败，可点击顶部刷新按钮重新请求或查看浏览器控制台。</p>
            <p>・ 建议配合离线日志与安全预警服务一同使用，及时发现异常操作。</p>
          </div>
        </GlassSection>
      </GlassLayout>
    </AuthGuard>
  )
}

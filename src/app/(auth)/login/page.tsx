'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles, MessageCircle, Shield } from 'lucide-react'
import Image from 'next/image'

import '@/styles/auth-modern.css'

import { Illustration3DModern } from '@/components/auth/Illustration3DModern'
import { FloatingElementsModern } from '@/components/auth/FloatingElementsModern'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
})

type LoginForm = z.infer<typeof loginSchema>

function AuthLoading({ title, description }: { title: string; description?: string }) {
  return (
    <div className="auth-modern-container">
      <div className="auth-modern-card" style={{ maxWidth: '400px' }}>
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#4A90E2]" />
          <div className="space-y-2 text-center">
            <p className="text-base font-medium text-[#1E3A5F]">{title}</p>
            {description && <p className="text-sm text-[#4A6785]">{description}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function LoginInner() {
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const { signIn, loading, user, initialized } = useAuthStore()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') || '/dashboard'

  useEffect(() => {
    if (initialized && user) {
      router.replace(redirectTo)
    }
  }, [initialized, user, redirectTo, router])

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginForm) => {
    const { error } = await signIn(data.email, data.password)

    if (error) {
      toast({
        title: '登录失败',
        description: error.message || '请检查邮箱与密码是否正确',
        variant: 'destructive',
      })
      return
    }

    toast({
      title: '登录成功',
      description: '欢迎回到Tsuki的个人空间',
    })
    router.replace(redirectTo)
  }

  if (!initialized) {
    return <AuthLoading title="正在加载" description="请稍候，正在准备登录页面" />
  }

  if (user) {
    return <AuthLoading title="正在跳转" description="检测到您已登录，即将进入工作台" />
  }

  return (
    <div className="auth-modern-container">
      {/* 浮动装饰元素 */}
      <FloatingElementsModern />

      <div className="auth-modern-layout">
        {/* 左侧3D插画 */}
        <div className="illustration-modern-section">
          <Illustration3DModern type="login" animated />

          {/* 左侧说明文字 */}
          <div className="absolute bottom-0 left-0 right-0 p-8 text-center">
            <h3 className="text-2xl font-bold mb-4 text-[#1E3A5F]">欢迎来到Tsuki的个人空间</h3>
            <div className="space-y-3 text-sm text-[#4A6785]">
              <div className="flex items-center gap-2 justify-center">
                <Sparkles className="w-4 h-4 text-[#4A90E2]" />
                <span>智能日记，记录美好时光</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <Shield className="w-4 h-4 text-[#4A90E2]" />
                <span>数据安全，隐私保护</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <MessageCircle className="w-4 h-4 text-[#4A90E2]" />
                <span>AI助手，陪伴成长</span>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧登录表单 */}
        <div className="form-modern-section">
          <div className="auth-modern-card">
            {/* Tsuki头像Logo */}
            <div className="flex justify-center mb-6">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-[#4A90E2] shadow-lg">
                <Image
                  src="/tsuki-avatar.jpg"
                  alt="Tsuki"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            <h1 className="auth-modern-title">用户登录</h1>
            <p className="auth-modern-subtitle">欢迎来到Tsuki的个人空间</p>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              {/* 邮箱输入 */}
              <div className="input-modern-group">
                <label className="input-modern-label">邮箱地址</label>
                <div className="input-modern-wrapper">
                  <input
                    type="email"
                    className={`input-modern-field ${form.formState.errors.email ? 'error' : ''}`}
                    placeholder="请输入邮箱地址"
                    {...form.register('email')}
                  />
                  <Mail className="input-modern-icon w-5 h-5" />
                </div>
                {form.formState.errors.email && (
                  <p className="input-modern-error">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* 密码输入 */}
              <div className="input-modern-group">
                <label className="input-modern-label">密码</label>
                <div className="input-modern-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={`input-modern-field pr-12 ${form.formState.errors.password ? 'error' : ''}`}
                    placeholder="请输入密码"
                    {...form.register('password')}
                  />
                  <Lock className="input-modern-icon w-5 h-5" />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9AAD] hover:text-[#4A90E2] transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {form.formState.errors.password && (
                  <p className="input-modern-error">{form.formState.errors.password.message}</p>
                )}
              </div>

              {/* 记住登录 & 忘记密码 */}
              <div className="remember-modern-group">
                <label className="remember-modern-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>记住登录状态</span>
                </label>
                <Link href="/forgot-password" className="btn-modern-text">
                  忘记密码？
                </Link>
              </div>

              {/* 登录按钮 */}
              <button
                type="submit"
                className="btn-modern-primary"
                disabled={loading}
              >
                {loading && <Loader2 className="inline-block w-4 h-4 mr-2 animate-spin" />}
                {loading ? '正在登录...' : '登录'}
              </button>

              {/* 分割线 */}
              <div className="divider-modern">
                <span>或</span>
              </div>

              {/* 第三方登录 */}
              <div className="third-party-modern">
                <button type="button" className="btn-modern-social">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#07C160">
                    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18z"/>
                    <path d="M24 14.471c0 3.317-3.324 6.005-7.42 6.005-.758 0-1.48-.094-2.166-.266a.722.722 0 0 0-.582.082l-1.626.961a.272.272 0 0 1-.14.045.241.241 0 0 1-.243-.247c0-.06.024-.119.04-.178l.333-1.258a.492.492 0 0 0-.178-.555c-1.535-1.139-2.517-2.844-2.517-4.72 0-3.317 3.324-6.005 7.42-6.005s7.42 2.688 7.42 6.005zm-11.44-1.888a.982.982 0 0 0-.98.988c0 .545.44.987.98.987a.982.982 0 0 0 .98-.987.982.982 0 0 0-.98-.988zm4.86 0a.982.982 0 0 0-.98.988c0 .545.44.987.98.987a.982.982 0 0 0 .98-.987.982.982 0 0 0-.98-.988z"/>
                  </svg>
                  <span>微信登录</span>
                </button>
                <button type="button" className="btn-modern-social">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1296DB">
                    <path d="M18.574 13.711a.91.91 0 0 0 .898-.898c0-.498-.399-.898-.898-.898s-.898.4-.898.898c0 .5.4.898.898.898zm-4.425 0a.91.91 0 0 0 .898-.898c0-.498-.4-.898-.898-.898-.5 0-.898.4-.898.898 0 .5.399.898.898.898zm6.567 5.04a.347.347 0 0 0-.172.37c0 .048 0 .097.025.147.098.417.294 1.081.294 1.106 0 .073.025.122.025.172a.22.22 0 0 1-.221.22c-.05 0-.074-.024-.123-.048l-1.449-.836a.799.799 0 0 0-.344-.098c-.073 0-.147 0-.196.024-.688.197-1.4.295-2.161.295-3.66 0-6.607-2.457-6.607-5.505 0-3.047 2.947-5.505 6.607-5.505 3.659 0 6.606 2.458 6.606 5.505 0 1.647-.884 3.146-2.284 4.154zM16.674 8.099a9.112 9.112 0 0 0-.28-.05 8.074 8.074 0 0 0-1.964-.098c-3.953.293-6.975 3.293-7.265 7.123-.05.541-.05 1.081.022 1.622a.457.457 0 0 0 .196-.049 6.203 6.203 0 0 0 1.253-.516c.03-.02.062-.04.093-.06a7.77 7.77 0 0 1-.882-3.585c0-2.844 2.293-5.333 5.774-6.273a.708.708 0 0 1 .172-.05c.05 0 .098-.024.147-.024.822-.147 1.646-.197 2.53-.197.216 0 .417 0 .612.025h.027a9.723 9.723 0 0 0-.44-2.08.143.143 0 0 1 .049-.172.141.141 0 0 1 .172.048c1.67 2.04 1.84 4.686 1.424 6.58.049.024.098.073.147.097a.627.627 0 0 0 .196.074c.123.024.246.05.344.098.197-.647.246-1.4.246-2.137-.05-4.367-3.487-7.843-7.795-7.892h-.123zM12.079 4.93a.347.347 0 0 0-.346.346.347.347 0 1 0 .346-.346z"/>
                  </svg>
                  <span>QQ登录</span>
                </button>
              </div>

              {/* 注册入口 */}
              <div className="auth-modern-footer">
                还没有账号？
                <Link href="/register" className="auth-modern-link ml-1">
                  立即注册
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading title="正在准备登录" /> }>
      <LoginInner />
    </Suspense>
  )
}

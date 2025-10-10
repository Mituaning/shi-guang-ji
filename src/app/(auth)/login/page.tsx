'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react'

import '@/styles/auth.css'

import { Illustration3D } from '@/components/auth/Illustration3D'
import { FloatingGroup } from '@/components/auth/FloatingDecoration'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
})

type LoginForm = z.infer<typeof loginSchema>

function AuthLoading({ title, description }: { title: string; description?: string }) {
  return (
    <GlassLayout
      preset="minimal"
      disableOrbs
      className="min-h-screen"
      contentClassName="max-w-md"
    >
      <GlassSection glassStrength="soft" contentClassName="items-center gap-4 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <div className="space-y-1">
          <p className="text-base font-medium text-white/90">{title}</p>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

function LoginInner() {
  const [showPassword, setShowPassword] = useState(false)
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

  const illustration = useMemo(
    () => (
      <div className="relative flex h-full items-center justify-center">
        <Illustration3D type="login" />
        <FloatingGroup />
      </div>
    ),
    []
  )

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
      description: '欢迎回到拾光集',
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
    <GlassLayout
      preset="hero"
      className="min-h-screen"
      contentClassName="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start"
      illustration={illustration}
    >
      <GlassSection
        title="拾光集 · 创作登陆站"
        description="登录后即可同步 AI 灵感、日记与多媒体素材，让灵感从指尖到舞台都井然有序。"
        glassStrength="soft"
      >
        <div className="grid gap-4 text-sm text-white/80">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>跨终端同步写作、图像、音乐创意，随时切换到最专注的工作状态。</p>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>启用时间胶囊、创意看板与数据洞察，追踪每一次灵感迭代。</p>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>即将上线的协同写作、音图联动模块会第一时间向登录用户开放体验。</p>
          </div>
        </div>
      </GlassSection>

      <GlassSection title="账号登录" glassStrength="soft" contentClassName="gap-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-white/80">邮箱地址</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                      <Input
                        type="email"
                        className="auth-input pl-11"
                        placeholder="name@example.com"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-white/80">密码</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        className="auth-input pl-11 pr-12"
                        placeholder="请输入登录密码"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-0 text-white/60 hover:bg-transparent"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4 rounded border-white/30 bg-white/10" />
                <span>记住登录状态</span>
              </label>
              <Link href="/forgot-password" className="auth-link">忘记密码？</Link>
            </div>

            <Button type="submit" className="btn-gradient h-11 w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? '正在登录...' : '登录'}
            </Button>
          </form>
        </Form>

        <div className="text-center text-sm text-muted-foreground">
          还沒有账号？
          <Link href="/register" className="auth-link ml-1 text-white">
            立即注册
          </Link>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading title="正在准备登录" /> }>
      <LoginInner />
    </Suspense>
  )
}

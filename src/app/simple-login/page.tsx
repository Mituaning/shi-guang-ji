'use client'

import { useEffect, useState } from 'react'
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

import '@/styles/auth.css'

import { Illustration3D } from '@/components/auth/Illustration3D'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function SimpleLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const { signIn, loading, user, initialized } = useAuthStore()
  const { toast } = useToast()

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  useEffect(() => {
    if (initialized && user) {
      window.location.href = '/dashboard'
    }
  }, [initialized, user])

  const onSubmit = async (values: LoginForm) => {
    const { error } = await signIn(values.email, values.password)

    if (error) {
      console.error('SimpleLogin: sign in failed', error)
      toast({
        variant: 'destructive',
        title: '登录失败',
        description: error.message || '登录时发生错误，请稍后再试。',
      })
    } else {
      toast({
        title: '登录成功',
        description: '正在跳转到控制台…',
      })
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 800)
    }
  }

  if (!initialized || user) {
    return (
      <GlassLayout
        preset="hero"
        disableAnimations
        contentClassName="max-w-xl pb-20 pt-24"
        header={
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
              Auth
            </div>
            <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary">
              <Loader2 className="h-6 w-6 animate-spin" />
              正在准备登录环境
            </h1>
            <p className="mt-3 max-w-lg text-sm text-muted-foreground">
              正在检测当前会话与配置，请稍候…
            </p>
          </div>
        }
      >
        <GlassSection glassStrength="soft">
          <div className="glass-surface/secondary flex items-center justify-center gap-3 rounded-2xl border border-white/10 p-6 text-sm text-white/80">
            <Loader2 className="h-4 w-4 animate-spin" />
            倘若页面长时间停留，请刷新或尝试应急登录入口。
          </div>
        </GlassSection>
      </GlassLayout>
    )
  }

  return (
    <GlassLayout
      preset="hero"
      contentClassName="max-w-4xl pb-20 pt-24"
      illustration={<Illustration3D type="login" />}
      header={
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-white/70">
            Simple Login
          </div>
          <h1 className="mt-6 flex items-center gap-3 text-3xl font-semibold text-gradient-primary md:text-4xl">
            <Lock className="h-7 w-7 text-primary" />
            简化认证通道
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">
            面向测试环境的快捷登录入口，用于绕过完整的多步骤验证，直接验证邮箱与密码是否可用。
          </p>
        </div>
      }
      disableAnimations
    >
      <GlassSection
        title="输入凭据"
        description="请输入测试邮箱与密码，成功后会自动跳转到仪表盘。"
        glassStrength="soft"
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/80">邮箱</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="请输入登录邮箱"
                      className="auth-input"
                      {...field}
                    />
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
                  <FormLabel className="text-white/80">密码</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="请输入登录密码"
                        className="auth-input pr-12"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-1.5 top-1.5 h-8 w-8 text-white/70 hover:bg-transparent"
                        aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="btn-gradient h-11 w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              登录
            </Button>
          </form>
        </Form>

        <div className="glass-surface/secondary mt-4 rounded-2xl border border-white/10 p-5 text-sm text-white/75">
          这是一个跳过多因子校验的简化页面，主要用于调试或临时验证。请勿在生产环境长时间启用。
        </div>
      </GlassSection>

      <GlassSection title="提示" description="如果仍然无法登录，可尝试以下操作。">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="glass-surface/secondary rounded-2xl border border-white/10 p-5 text-sm text-white/75">
            ・ 检查账号是否已完成邮箱验证，或重置密码后再试。
          </div>
          <div className="glass-surface/secondary rounded-2xl border border-white/10 p-5 text-sm text-white/75">
            ・ 使用 <span className="text-gradient-primary">/emergency-login</span> 应急入口快速排查 Supabase 会话问题。
          </div>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

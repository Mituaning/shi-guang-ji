'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User } from 'lucide-react'

import '@/styles/auth.css'

import { Illustration3D } from '@/components/auth/Illustration3D'
import { FloatingGroup } from '@/components/auth/FloatingDecoration'
import { PasswordStrength } from '@/components/auth/PasswordStrength'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const registerSchema = z
  .object({
    username: z.string().min(2, '用户名至少需要 2 个字符').max(50, '用户名不可以超过 50 个字符'),
    email: z.string().email('请输入有效的邮箱地址'),
    password: z
      .string()
      .min(10, '密码至少 10 位')
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/u, '密码需包含大小写字母、数字与特殊字符'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: '两次输入的密码不一致',
  })

type RegisterForm = z.infer<typeof registerSchema>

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

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { signUp, loading, user, initialized } = useAuthStore()
  const { toast } = useToast()
  const router = useRouter()

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const password = form.watch('password')

  const illustration = useMemo(
    () => (
      <div className="relative flex h-full items-center justify-center">
        <Illustration3D type="register" />
        <FloatingGroup />
      </div>
    ),
    []
  )

  useEffect(() => {
    if (initialized && user) {
      router.replace('/dashboard')
    }
  }, [initialized, user, router])

  const onSubmit = async (data: RegisterForm) => {
    const { error } = await signUp(data.email, data.password, data.username)

    if (error) {
      toast({
        title: '注册失败',
        description: error.message || '注册过程中出现问题，请稍后再试',
        variant: 'destructive',
      })
      return
    }

    toast({
      title: '注册成功',
      description: '账号已经创建完成，欢迎加入拾光集',
    })

    setTimeout(() => router.push('/login'), 1000)
  }

  if (!initialized) {
    return <AuthLoading title="正在准备注册" description="请稍候，加载表单中" />
  }

  if (user) {
    return <AuthLoading title="您已登录" description="即将跳转至工作台" />
  }

  return (
    <GlassLayout
      preset="hero"
      className="min-h-screen"
      contentClassName="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start"
      illustration={illustration}
    >
      <GlassSection
        title="新成员入驻 · 拾光集"
        description="一步完成账号创建，解锁日记、媒体库、创意空间与时间胶囊的完整体验。"
        glassStrength="soft"
      >
        <div className="grid gap-4 text-sm text-white/80">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>先享受 30 天创意会员体验，所有设备自动同步笔记、灵感与 AI 提示。</p>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>为不同创作类型准备了专属模板，可随时复制、调整并邀请协作。</p>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 h-4 w-4 text-primary" />
            <p>注册即启用安全加密与时间胶囊提示，让重要节点不再错过。</p>
          </div>
        </div>
      </GlassSection>

      <GlassSection title="创建账号" glassStrength="soft" contentClassName="gap-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-white/80">用户名</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                      <Input className="auth-input pl-11" placeholder="给自己取一个标志性 ID" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-white/80">邮箱地址</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                      <Input type="email" className="auth-input pl-11" placeholder="name@example.com" {...field} />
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
                        placeholder="至少 10 位，需包含大小写、数字和符号"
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
                  {password && <PasswordStrength password={password} className="mt-2" />}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm text-white/80">确认密码</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="auth-input pl-11 pr-12"
                        placeholder="请再次输入密码"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-0 text-white/60 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="btn-gradient h-11 w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? '正在创建账户...' : '注册'}
            </Button>
          </form>
        </Form>

        <div className="text-center text-xs text-muted-foreground">
          注册即表示同意
          <Link href="/terms" className="auth-link mx-1 text-white">
            用户协议
          </Link>
          与
          <Link href="/privacy" className="auth-link ml-1 text-white">
            隐私政策
          </Link>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          已经拥有账户？
          <Link href="/login" className="auth-link ml-1 text-white">
            立即登录
          </Link>
        </div>
      </GlassSection>
    </GlassLayout>
  )
}

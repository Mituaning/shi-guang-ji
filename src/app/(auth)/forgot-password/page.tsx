'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2, Mail, Sparkles } from 'lucide-react'

import '@/styles/auth.css'

import { AuthGuard } from '@/components/auth/AuthGuard'
import { FloatingGroup } from '@/components/auth/FloatingDecoration'
import { Illustration3D } from '@/components/auth/Illustration3D'
import { GlassLayout, GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const forgotPasswordSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
})

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>

export default function ForgotPasswordPage() {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { resetPassword } = useAuthStore()
  const { toast } = useToast()

  const form = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  })

  const { formState } = form
  const { isSubmitting } = formState

  const illustration = useMemo(
    () => (
      <div className="relative flex h-full items-center justify-center">
        <Illustration3D type="forgot-password" />
        <FloatingGroup />
      </div>
    ),
    []
  )

  const onSubmit = async (data: ForgotPasswordForm) => {
    const { error } = await resetPassword(data.email)

    if (error) {
      toast({
        title: '发送失败',
        description: error.message || '发送重置邮件时出现问题，请稍后再试',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitted(true)
    toast({
      title: '邮件已发送',
      description: '请查收邮箱并按照提示完成密码重置。',
    })
  }

  return (
    <AuthGuard requireAuth={false}>
      <GlassLayout
        preset="hero"
        className="min-h-screen"
        contentClassName="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.85fr)] items-start"
        illustration={illustration}
      >
        <GlassSection
          title="找回密码"
          description="输入注册邮箱，我们会发送一封包含重置链接的邮件，帮助你快速恢复访问。"
          glassStrength="soft"
        >
          <div className="grid gap-4 text-sm text-white/80">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1 h-4 w-4 text-primary" />
              <p>安全提醒：为了保障数据安全，链接有效期有限，请尽快完成操作。</p>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1 h-4 w-4 text-primary" />
              <p>若长时间未收到邮件，可检查垃圾箱或重新提交申请。</p>
            </div>
          </div>
        </GlassSection>

        {isSubmitted ? (
          <GlassSection glassStrength="soft" contentClassName="items-center gap-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-2">
              <p className="text-lg font-semibold text-white">邮件已发送</p>
              <p className="text-sm text-muted-foreground">
                如果在 5 分钟内没有收到邮件，请检查垃圾邮箱或再次提交。
              </p>
            </div>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <span>
                也可以
                <Link href="/login" className="auth-link ml-1 text-white">
                  返回登录页
                </Link>
                ，尝试其他方式。
              </span>
              <Button variant="outline" onClick={() => setIsSubmitted(false)}>
                重新发送邮件
              </Button>
            </div>
          </GlassSection>
        ) : (
          <GlassSection title="填写注册邮箱" glassStrength="soft" contentClassName="gap-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm text-white/80">邮箱</FormLabel>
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

                <Button type="submit" className="btn-gradient h-11 w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isSubmitting ? '正在发送...' : '发送重置邮件'}
                </Button>
              </form>
            </Form>

            <div className="text-center text-sm text-muted-foreground">
              想起密码了？
              <Link href="/login" className="auth-link ml-1 text-white">
                返回登录
              </Link>
            </div>
          </GlassSection>
        )}
      </GlassLayout>
    </AuthGuard>
  )
}

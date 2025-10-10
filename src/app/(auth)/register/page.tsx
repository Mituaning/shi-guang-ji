'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles, User, Gift, Heart, CheckCircle } from 'lucide-react'
import Image from 'next/image'

import '@/styles/auth-modern.css'

import { Illustration3DModern } from '@/components/auth/Illustration3DModern'
import { FloatingElementsModern } from '@/components/auth/FloatingElementsModern'
import { PasswordStrengthModern } from '@/components/auth/PasswordStrengthModern'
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

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [sendCodeTimer, setSendCodeTimer] = useState(0)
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

  useEffect(() => {
    if (initialized && user) {
      router.replace('/dashboard')
    }
  }, [initialized, user, router])

  // 验证码倒计时
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (sendCodeTimer > 0) {
      timer = setTimeout(() => setSendCodeTimer(sendCodeTimer - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [sendCodeTimer])

  const handleSendCode = () => {
    const email = form.getValues('email')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({
        title: '请输入有效的邮箱地址',
        variant: 'destructive'
      })
      return
    }

    // 模拟发送验证码
    setSendCodeTimer(60)
    toast({
      title: '验证码已发送',
      description: '请查收您的邮箱'
    })
  }

  const onSubmit = async (data: RegisterForm) => {
    if (!agreedToTerms) {
      toast({
        title: '请同意用户协议和隐私政策',
        variant: 'destructive'
      })
      return
    }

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
      description: '账号已经创建完成，欢迎加入Tsuki的个人空间',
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
    <div className="auth-modern-container">
      {/* 浮动装饰元素 */}
      <FloatingElementsModern />

      <div className="auth-modern-layout">
        {/* 左侧3D插画 */}
        <div className="illustration-modern-section">
          <Illustration3DModern type="register" animated />

          {/* 左侧说明文字 */}
          <div className="absolute bottom-0 left-0 right-0 p-8 text-center">
            <h3 className="text-2xl font-bold mb-4 text-[#1E3A5F]">加入Tsuki的个人空间</h3>
            <div className="space-y-3 text-sm text-[#4A6785]">
              <div className="flex items-center gap-2 justify-center">
                <Gift className="w-4 h-4 text-[#4A90E2]" />
                <span>新用户专享30天会员体验</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <Heart className="w-4 h-4 text-[#4A90E2]" />
                <span>AI陪伴，记录成长点滴</span>
              </div>
              <div className="flex items-center gap-2 justify-center">
                <CheckCircle className="w-4 h-4 text-[#4A90E2]" />
                <span>端到端加密，保护隐私</span>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧注册表单 */}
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

            <h1 className="auth-modern-title">创建账号</h1>
            <p className="auth-modern-subtitle">加入Tsuki的个人空间，开启精彩旅程</p>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* 用户名输入 */}
              <div className="input-modern-group">
                <label className="input-modern-label">用户名</label>
                <div className="input-modern-wrapper">
                  <input
                    className={`input-modern-field ${form.formState.errors.username ? 'error' : ''}`}
                    placeholder="请设置用户名"
                    {...form.register('username')}
                  />
                  <User className="input-modern-icon w-5 h-5" />
                </div>
                {form.formState.errors.username && (
                  <p className="input-modern-error">{form.formState.errors.username.message}</p>
                )}
                <p className="text-xs text-[#8B9AAD] mt-1">6-20个字符，支持字母、数字、下划线</p>
              </div>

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
                    placeholder="请设置密码"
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
                {password && <PasswordStrengthModern password={password} className="mt-2" />}
                {form.formState.errors.password && (
                  <p className="input-modern-error">{form.formState.errors.password.message}</p>
                )}
              </div>

              {/* 确认密码 */}
              <div className="input-modern-group">
                <label className="input-modern-label">确认密码</label>
                <div className="input-modern-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={`input-modern-field pr-12 ${form.formState.errors.confirmPassword ? 'error' : ''}`}
                    placeholder="请再次输入密码"
                    {...form.register('confirmPassword')}
                  />
                  <Lock className="input-modern-icon w-5 h-5" />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9AAD] hover:text-[#4A90E2] transition-colors"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {form.formState.errors.confirmPassword && (
                  <p className="input-modern-error">{form.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              {/* 验证码 */}
              <div className="input-modern-group">
                <label className="input-modern-label">验证码</label>
                <div className="verification-modern-group">
                  <input
                    className="input-modern-field verification-modern-input"
                    placeholder="请输入验证码"
                  />
                  <button
                    type="button"
                    className="btn-modern-send-code"
                    onClick={handleSendCode}
                    disabled={sendCodeTimer > 0}
                  >
                    {sendCodeTimer > 0 ? `${sendCodeTimer}秒后重发` : '发送验证码'}
                  </button>
                </div>
              </div>

              {/* 用户协议 */}
              <div className="agreement-modern-group">
                <label className="agreement-modern-checkbox">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                  />
                  <span>
                    我已阅读并同意
                    <Link href="/terms" className="auth-modern-link mx-1">用户协议</Link>
                    和
                    <Link href="/privacy" className="auth-modern-link ml-1">隐私政策</Link>
                  </span>
                </label>
              </div>

              {/* 注册按钮 */}
              <button
                type="submit"
                className="btn-modern-primary"
                disabled={loading || !agreedToTerms}
              >
                {loading && <Loader2 className="inline-block w-4 h-4 mr-2 animate-spin" />}
                {loading ? '正在创建账户...' : '注册'}
              </button>

              {/* 登录入口 */}
              <div className="auth-modern-footer">
                已经拥有账户？
                <Link href="/login" className="auth-modern-link ml-1">
                  立即登录
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

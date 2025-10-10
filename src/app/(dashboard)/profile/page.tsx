'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { UserCircle2 } from 'lucide-react'

import '@/styles/auth.css'

import { AvatarUpload } from '@/components/common/AvatarUpload'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'

const profileSchema = z.object({
  username: z
    .string({ required_error: '用户名为必填项' })
    .min(2, '用户名至少需要 2 个字符')
    .max(50, '用户名不能超过 50 个字符'),
  bio: z.string().max(200, '个人简介不能超过 200 个字符').optional(),
})

type ProfileForm = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const { user, profile, updateProfile, loading } = useAuthStore()
  const { toast } = useToast()

  const [isEditing, setIsEditing] = useState(false)

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: profile?.username || '',
      bio: profile?.bio || '',
    },
  })

  const handleAvatarUpdate = (avatarUrl: string) => {
    console.log('头像已更新:', avatarUrl)
  }

  const onSubmit = async (data: ProfileForm) => {
    const { error } = await updateProfile({
      username: data.username,
      bio: data.bio || null,
    })

    if (error) {
      toast({
        title: '更新失败',
        description: error.message || '更新个人资料时出现错误',
        variant: 'destructive',
      })
    } else {
      toast({ title: '更新成功', description: '您的个人资料已更新' })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    form.reset({ username: profile?.username || '', bio: profile?.bio || '' })
  }

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="diary" className="z-0" disableAnimations />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <UserCircle2 className="h-5 w-5 text-primary" />
                个人资料
              </span>
            }
            description="管理头像、昵称以及个人简介，完善你的Tsuki的个人空间身份。"
            actions={
              !isEditing ? (
                <Button className="btn-gradient" onClick={() => setIsEditing(true)}>
                  编辑资料
                </Button>
              ) : null
            }
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              资料信息将用于展示在日记、媒体等页面，便于识别你的创作与收藏。
            </p>
          </GlassSection>

          <GlassSection title="基础信息" description="头像、昵称与联系方式。">
            <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
              <div className="glass-surface flex flex-col items-center gap-4 p-6">
                <AvatarUpload
                  currentAvatarUrl={profile?.avatar_url}
                  username={profile?.username}
                  onAvatarUpdate={handleAvatarUpdate}
                  size="lg"
                  editable={isEditing}
                />
                <div className="text-center">
                  <p className="text-lg font-medium text-gradient-primary">{profile?.username || '用户'}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
                <p className="text-xs text-muted-foreground">支持 PNG、JPG、GIF，建议尺寸 512×512。</p>
              </div>

              <div className="glass-surface p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>用户名</FormLabel>
                            <FormControl>
                              <Input
                                className="auth-input"
                                disabled={!isEditing || loading}
                                placeholder="请输入昵称"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="space-y-2">
                        <FormLabel>邮箱</FormLabel>
                        <Input value={user?.email || ''} disabled className="auth-input opacity-70" />
                        <p className="text-xs text-muted-foreground">邮箱用于登录，暂不支持修改。</p>
                      </div>
                    </div>

                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>个人简介</FormLabel>
                          <FormControl>
                            <Textarea
                              className="auth-input min-h-[120px] resize-none"
                              placeholder="介绍一下自己吧…"
                              disabled={!isEditing || loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {isEditing && (
                      <div className="flex justify-end gap-3">
                        <Button type="button" variant="outline" onClick={handleCancel} disabled={loading}>
                          取消
                        </Button>
                        <Button type="submit" disabled={loading} className="btn-gradient">
                          保存更改
                        </Button>
                      </div>
                    )}
                  </form>
                </Form>
              </div>
            </div>
          </GlassSection>

          <GlassSection title="账户信息" description="查看账户安全状态与注册信息。">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="glass-surface flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg" />
                <div>
                  <p className="text-sm font-medium text-gradient-primary">用户 ID</p>
                  <p className="text-xs text-muted-foreground">{user?.id?.slice(0, 8)}…</p>
                </div>
              </div>

              <div className="glass-surface flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-500 text-white shadow-lg" />
                <div>
                  <p className="text-sm font-medium text-gradient-primary">邮箱验证</p>
                  <p className="text-xs text-muted-foreground">{user?.email_confirmed_at ? '已验证' : '未验证'}</p>
                </div>
              </div>

              <div className="glass-surface flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-pink-500 text-white shadow-lg" />
                <div>
                  <p className="text-sm font-medium text-gradient-primary">注册时间</p>
                  <p className="text-xs text-muted-foreground">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString('zh-CN') : '未知'}
                  </p>
                </div>
              </div>

              <div className="glass-surface flex items-center gap-3 p-5">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg" />
                <div>
                  <p className="text-sm font-medium text-gradient-primary">最后登录</p>
                  <p className="text-xs text-muted-foreground">
                    {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString('zh-CN') : '未知'}
                  </p>
                </div>
              </div>
            </div>
          </GlassSection>
        </div>
      </div>
    </DashboardLayout>
  )
}

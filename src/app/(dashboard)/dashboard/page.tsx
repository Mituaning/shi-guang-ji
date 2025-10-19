'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, BookOpen, Heart, TrendingUp } from 'lucide-react'

import '@/styles/auth.css'

import { OptimizedDashboard } from '@/components/analytics/OptimizedDashboard'
import { Illustration3D } from '@/components/auth/Illustration3D'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { calculateStreaks } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import {
  createDashboardAnalyticsMap,
  type DashboardAnalyticsBundle,
  type PeriodOption,
} from '@/lib/analytics/dashboardBundles'
import { useAuthStore } from '@/stores/authStore'
import { useCheckInStore } from '@/stores/checkInStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useMediaStore } from '@/stores/mediaStore'


type Activity = {
  type: 'checkin' | 'diary' | 'photo'
  date: Date
  description: string
  color: string
}

function getRelativeTime(date: Date) {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return '刚才'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} 分钟前`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} 小时前`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} 天前`
  return date.toLocaleDateString('zh-CN')
}

export default function DashboardPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { user, profile, initialized } = useAuthStore()
  const { checkIns, getCheckIns } = useCheckInStore()
  const { diaries, getDiaries } = useDiaryStore()
  const { mediaFiles, getMediaFiles } = useMediaStore()

  const streakSummary = useMemo(
    () => calculateStreaks({ diaries, checkIns, mediaFiles }),
    [diaries, checkIns, mediaFiles],
  )

  const analyticsByPeriod = useMemo<Record<PeriodOption, DashboardAnalyticsBundle>>(() => {
    const streakDays = streakSummary.currentStreak
    return createDashboardAnalyticsMap({ diaries, checkIns, mediaFiles, streakDays })
  }, [checkIns, diaries, mediaFiles, streakSummary])

  const handleGoToCheckIn = () => {
    router.push('/check-in')
  }

  const handleGoToDiary = () => {
    router.push('/diary/new')
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files.length > 0) {
      router.push('/media')
    }
  }

  const activities = useMemo(() => {
    const result: Activity[] = []

    checkIns.slice(0, 3).forEach((checkIn) => {
      result.push({
        type: 'checkin',
        date: new Date(checkIn.created_at),
        description: '完成了每日打卡',
        color: 'bg-blue-500',
      })
    })

    diaries.slice(0, 3).forEach((diary) => {
      result.push({
        type: 'diary',
        date: new Date(diary.created_at),
        description: `发布了新日记《${diary.title || '无标题'}》`,
        color: 'bg-green-500',
      })
    })

    mediaFiles
      .filter((file) => file.file_type === 'image')
      .slice(0, 3)
      .forEach((photo) => {
        result.push({
          type: 'photo',
          date: new Date(photo.created_at),
          description: '上传了新照片',
          color: 'bg-sky-500',
        })
      })

    return result.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5)
  }, [checkIns, diaries, mediaFiles])

  useEffect(() => {
    if (user) {
      getCheckIns()
      getDiaries(1)
      getMediaFiles(1)
    }
  }, [user, getCheckIns, getDiaries, getMediaFiles])

  useEffect(() => {
    if (initialized && !user) {
      router.push('/login?redirectTo=/dashboard')
    }
  }, [initialized, user, router])

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  const quickActions = [
    {
      id: 'checkin',
      title: '今日打卡',
      description: '记录今天的心情和状态 😊',
      gradient: 'from-blue-500 to-cyan-500',
      onClick: handleGoToCheckIn,
      buttonText: '立即打卡',
    },
    {
      id: 'diary',
      title: '写一篇日记',
      description: '分享你的故事与灵感 ✍️',
      gradient: 'from-blue-500 to-sky-500',
      onClick: handleGoToDiary,
      buttonText: '新建日记',
    },
    {
      id: 'photo',
      title: '添加照片',
      description: '上传回忆照片，充实媒体库 📷',
      gradient: 'from-emerald-500 to-teal-500',
      onClick: () => fileInputRef.current?.click(),
      buttonText: '选择照片',
    },
  ]

  return (
    <DashboardLayout>
      <div className="app-gradient-bg rounded-[32px] px-4 py-10 sm:px-6 md:px-10">
        <div className="flex flex-col gap-10">
          <GlassSection
            className="relative overflow-hidden"
            glassStrength="soft"
            contentClassName="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]"
          >
            <OrbLayer preset="dashboard" disableAnimations className="absolute inset-0 z-0 opacity-90" />
            <div className="relative z-10 space-y-5">
              <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Tsuki Dashboard</p>
              <h1 className="text-4xl font-semibold leading-snug text-gradient-primary md:text-5xl">
                欢迎回来，{profile?.username || user?.email?.split('@')[0] || '时光记录者'}
              </h1>
              <p className="text-base text-muted-foreground md:text-lg">
                今天也是记录美好时光的好日子，让我们一起看看你的成长轨迹吧！
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button className="btn-gradient px-6 py-5 text-base" onClick={handleGoToCheckIn}>
                  <Calendar className="mr-2 h-5 w-5" />
                  今日打卡
                </Button>
                <Button variant="outline" className="px-6 py-5 text-base" onClick={handleGoToDiary}>
                  <BookOpen className="mr-2 h-5 w-5" />
                  记录日记
                </Button>
              </div>
            </div>
            <div className="relative z-10 hidden items-center justify-center lg:flex">
              <div className="pointer-events-none absolute inset-0 rounded-full bg-white/10 blur-3xl" />
              <div className="relative drop-shadow-[0_25px_70px_rgba(107,158,255,0.35)]">
                <Illustration3D type="login" />
              </div>
            </div>
          </GlassSection>

          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                成长轨迹
              </span>
            }
            description="通过多维度图表了解近期的日记、打卡与心情趋势"
          >
            <OptimizedDashboard userId={user?.id ?? 'guest'} analytics={analyticsByPeriod} />
          </GlassSection>

          <GlassSection
            title="快捷操作"
            description="常用入口集中展示，快速开启新的记录"
          >
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {quickActions.map((action) => (
                <div
                  key={action.id}
                  className="glass-surface/secondary group relative overflow-hidden rounded-3xl border border-white/12 p-6"
                >
                  <span
                    className={cn(
                      'pointer-events-none absolute inset-y-8 right-[-30px] h-24 w-24 rounded-full bg-gradient-to-br opacity-40 blur-2xl transition-all duration-500 group-hover:scale-110',
                      action.gradient
                    )}
                    aria-hidden
                  />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gradient-primary">{action.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                  <Button
                    className="btn-gradient relative mt-6 w-full rounded-xl py-3 text-base"
                    onClick={action.onClick}
                  >
                    {action.buttonText}
                  </Button>
                </div>
              ))}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
          </GlassSection>

          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                最近活动
              </span>
            }
            description="了解你最近的记录和动态"
          >
            {activities.length === 0 ? (
              <div className="glass-surface/secondary flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/12 px-6 py-12 text-center">
                <span className="text-3xl">🌱</span>
                <p className="font-medium text-white/80">还没有活动记录</p>
                <p className="text-sm text-muted-foreground">开始你的第一次打卡或写下今日心情吧！</p>
              </div>
            ) : (
              <div className="relative pl-6">
                <span className="pointer-events-none absolute left-2 top-0 h-full w-px bg-gradient-to-b from-white/30 via-white/15 to-transparent" />
                {activities.map((activity, index) => (
                  <div
                    key={`${activity.type}-${index}`}
                    className="glass-surface/secondary relative mb-4 rounded-3xl border border-white/12 p-4 last:mb-0"
                  >
                    <span
                      className={cn(
                        'absolute left-[-26px] top-5 h-3 w-3 rounded-full border border-white/30 shadow-lg',
                        activity.color
                      )}
                    />
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-medium text-white/90">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{getRelativeTime(activity.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassSection>
        </div>
      </div>
    </DashboardLayout>
  )
}

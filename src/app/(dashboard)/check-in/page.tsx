'use client'

import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Heart } from 'lucide-react'

import '@/styles/auth.css'

import { CheckInCalendar } from '@/components/check-in/CheckInCalendar'
import { MoodSelector } from '@/components/check-in/MoodSelector'
import { CheckInStats } from '@/components/check-in/CheckInStats'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'
import { useCheckInStore } from '@/stores/checkInStore'
import { MOOD_OPTIONS, type MoodType } from '@/types/database'

const checkInSchema = z.object({
  mood: z.string().min(1, '请选择今天的心情'),
  note: z.string().max(200, '小记不能超过 200 个字符').optional(),
})

type CheckInForm = z.infer<typeof checkInSchema>

function getMoodMeta(mood: string) {
  const option = MOOD_OPTIONS.find((item) => item.value === mood)
  return {
    emoji: option?.emoji ?? '😊',
    label: option?.label ?? mood,
  }
}

export default function CheckInPage() {
  const { user } = useAuthStore()
  const { toast } = useToast()
  const { todayCheckIn, checkIns, loading, createCheckIn, getTodayCheckIn, getCheckIns } = useCheckInStore()

  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null)

  const form = useForm<CheckInForm>({
    resolver: zodResolver(checkInSchema),
    defaultValues: {
      mood: '',
      note: '',
    },
  })

  useEffect(() => {
    if (user) {
      getTodayCheckIn()
      getCheckIns()
    }
  }, [user, getTodayCheckIn, getCheckIns])

  useEffect(() => {
    if (todayCheckIn) {
      setSelectedMood(todayCheckIn.mood as MoodType)
      form.setValue('mood', todayCheckIn.mood)
      form.setValue('note', todayCheckIn.note || '')
    }
  }, [todayCheckIn, form])

  const hasCheckedInToday = useMemo(() => {
    if (!todayCheckIn) return false
    const today = new Date().toDateString()
    return new Date(todayCheckIn.created_at).toDateString() === today
  }, [todayCheckIn])

  const onSubmit = async (data: CheckInForm) => {
    if (!user) return

    const { error } = await createCheckIn({
      user_id: user.id,
      mood: data.mood,
      note: data.note || null,
    })

    if (error) {
      toast({ title: '打卡失败', description: error.message || '请稍后重试', variant: 'destructive' })
    } else {
      toast({ title: '打卡成功', description: '今天的心情已记录，继续保持美好的一天！' })
      getTodayCheckIn()
      getCheckIns()
    }
  }

  const handleMoodSelect = (mood: MoodType) => {
    setSelectedMood(mood)
    form.setValue('mood', mood)
  }

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="hero" className="z-0" />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                每日打卡
              </span>
            }
            description="用几秒钟记录当下的情绪和灵感，Tsuki的个人空间会陪伴你每一天。"
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              打卡后可在日历与统计中回顾轨迹，帮助你保持积极的创作与生活节奏。
            </p>
          </GlassSection>

          <GlassSection
            title={hasCheckedInToday ? '今日已打卡' : '今日打卡'}
            description={hasCheckedInToday ? '欣赏属于今天的闪光瞬间。' : '选择心情并写下一句话小记。'}
          >
            {hasCheckedInToday && todayCheckIn ? (
              <div className="glass-surface flex items-center gap-4 px-6 py-5">
                <div className="text-4xl">{getMoodMeta(todayCheckIn.mood).emoji}</div>
                <div className="space-y-1 text-sm">
                  <p className="text-base font-medium text-gradient-primary">
                    今天的心情：{getMoodMeta(todayCheckIn.mood).label}
                  </p>
                  {todayCheckIn.note && <p className="text-muted-foreground">{todayCheckIn.note}</p>}
                  <p className="text-xs text-muted-foreground">
                    打卡时间：{new Date(todayCheckIn.created_at).toLocaleString('zh-CN')}
                  </p>
                </div>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="mood"
                    render={() => (
                      <FormItem>
                        <FormLabel>今天的心情</FormLabel>
                        <FormControl>
                          <MoodSelector selectedMood={selectedMood} onMoodSelect={handleMoodSelect} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>一句话小记（可选）</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="记录今天发生的有趣事情…"
                            rows={3}
                            className="auth-input"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="btn-gradient w-full" disabled={loading || !selectedMood}>
                    {loading ? '记录中…' : '完成打卡'}
                  </Button>
                </form>
              </Form>
            )}
          </GlassSection>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <GlassSection title="打卡日历" description="查看历史记录，找回情绪波动的轨迹。">
              <div className="glass-surface p-6">
                <CheckInCalendar checkIns={checkIns} />
              </div>
            </GlassSection>

            <GlassSection title="统计概览" description="了解最近一段时间的打卡趋势。">
              <div className="glass-surface p-6">
                <CheckInStats checkIns={checkIns} />
              </div>
            </GlassSection>
          </div>

          <GlassSection title="心情词条" description="不同心情的含义与建议。">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {MOOD_OPTIONS.map((option) => (
                <div key={option.value} className="glass-surface flex flex-col gap-2 px-5 py-4">
                  <span className="text-2xl">{option.emoji}</span>
                  <p className="text-sm font-medium text-gradient-primary">{option.label}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
              ))}
            </div>
          </GlassSection>
        </div>
      </div>
    </DashboardLayout>
  )
}

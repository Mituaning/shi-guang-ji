'use client'

import { useCallback, useMemo, useState } from 'react'
import { Download, Filter, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DashboardStats } from './DashboardStats'
import { DashboardCharts } from './DashboardCharts'
import { DashboardInsights } from './DashboardInsights'

import {
  PERIOD_OPTIONS,
  type PeriodOption,
  type DashboardAnalyticsBundle,
  type DashboardData,
  type DashboardStatsSummary,
  type EmotionStat,
  type DailyDataPoint,
  type TimeDistribution,
  type TagStat,
  type WeatherMood,
} from '@/lib/analytics/dashboardBundles'

export type {
  DashboardAnalyticsBundle,
  DashboardData,
  DashboardStatsSummary,
  EmotionStat,
  DailyDataPoint,
  TimeDistribution,
  TagStat,
  WeatherMood,
  PeriodOption,
} from '@/lib/analytics/dashboardBundles'

export interface DashboardProps {
  userId: string
  dateRange?: {
    start: Date
    end: Date
  }
  analytics?: Partial<Record<PeriodOption, DashboardAnalyticsBundle>>
}

type TabOption = 'overview' | 'charts' | 'insights'

const useDashboardData = (userId: string, selectedPeriod: PeriodOption): DashboardData => {
  return useMemo(() => {
    const rangeDays = selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 90
    const userOffset = userId.length % 7

    const emotionData: EmotionStat[] = [
      { name: '开心', value: 45, percentage: 35 },
      { name: '平静', value: 30, percentage: 25 },
      { name: '兴奋', value: 25, percentage: 20 },
      { name: '焦虑', value: 15, percentage: 12 },
      { name: '悲伤', value: 8, percentage: 6 },
      { name: '愤怒', value: 2, percentage: 2 },
    ]

    const dailyData: DailyDataPoint[] = Array.from({ length: rangeDays }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (rangeDays - 1 - index))

      return {
        date: date.toISOString().split('T')[0],
        entries: Math.floor((index + userOffset) % 3) + 1,
        mood: Math.min(10, Math.floor((index + userOffset) % 5) + 6),
        words: Math.floor(Math.random() * 400) + 100,
      }
    })

    const timeDistribution: TimeDistribution[] = [
      { time: '早晨', count: 20 + userOffset },
      { time: '上午', count: 14 + ((userOffset + 2) % 5) },
      { time: '下午', count: 18 + ((userOffset + 3) % 7) },
      { time: '傍晚', count: 32 + ((userOffset + 1) % 6) },
      { time: '夜晚', count: 28 + ((userOffset + 4) % 6) },
    ]

    const tags: TagStat[] = [
      { name: '工作', count: 45 },
      { name: '生活', count: 38 },
      { name: '学习', count: 32 },
      { name: '旅行', count: 28 },
      { name: '健康', count: 25 },
      { name: '家庭', count: 22 },
      { name: '朋友', count: 18 },
      { name: '爱好', count: 15 },
    ]

    const mediaStats = {
      photos: 140 + userOffset * 3,
      videos: 20 + userOffset,
      audio: 6 + Math.floor(userOffset / 2),
    }

    const weatherMood: WeatherMood[] = [
      { weather: '晴天', avgMood: 8.5, count: 45 },
      { weather: '多云', avgMood: 7.2, count: 30 },
      { weather: '雨天', avgMood: 6.8, count: 20 },
      { weather: '雪天', avgMood: 8, count: 5 },
    ]

    return {
      emotionData,
      dailyData,
      timeDistribution,
      tags,
      mediaStats,
      weatherMood,
    }
  }, [selectedPeriod, userId])
}

const useStatsData = (data: DashboardData): DashboardStatsSummary => {
  return useMemo(() => {
    const totalEntries = data.dailyData.reduce((sum, day) => sum + day.entries, 0)
    const avgMood =
      data.dailyData.reduce((sum, day) => sum + day.mood, 0) / data.dailyData.length
    const totalPhotos = data.mediaStats.photos

    let streakDays = 0
    for (let index = data.dailyData.length - 1; index >= 0; index -= 1) {
      if (data.dailyData[index].entries > 0) {
        streakDays += 1
      } else {
        break
      }
    }

    return {
      totalEntries,
      avgMood: Math.round(avgMood * 10) / 10,
      totalPhotos,
      streakDays,
      monthlyGrowth: 12,
      completionRate: 85,
    }
  }, [data])
}

export const OptimizedDashboard = ({ userId, analytics }: DashboardProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodOption>('month')
  const [activeTab, setActiveTab] = useState<TabOption>('overview')

  const fallbackData = useDashboardData(userId, selectedPeriod)
  const analyticsForPeriod = analytics?.[selectedPeriod]
  const dashboardData = analyticsForPeriod?.data ?? fallbackData
  const computedStats = useStatsData(dashboardData)
  const statsData = analyticsForPeriod?.stats ?? computedStats

  const handleExportData = useCallback(() => {
    const dataToExport = {
      period: selectedPeriod,
      exportDate: new Date().toISOString(),
      stats: statsData,
      data: dashboardData,
    }

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `dashboard-data-${selectedPeriod}-${new Date()
      .toISOString()
      .split('T')[0]}.json`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }, [dashboardData, selectedPeriod, statsData])

  const handleShareData = useCallback(async () => {
    const periodLabel =
      selectedPeriod === 'week' ? '一周' : selectedPeriod === 'month' ? '一个月' : '一年'

    if (navigator.share) {
      try {
        await navigator.share({
          title: '我的日记数据分析',
          text: `我在过去${periodLabel}写了${statsData.totalEntries}篇日记，平均心情指数${statsData.avgMood}/10`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('分享失败:', error)
      }
      return
    }

    if ('clipboard' in navigator && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href)
      alert('链接已复制到剪贴板')
    } else {
      alert('当前浏览器不支持自动复制，请手动复制链接')
    }
  }, [selectedPeriod, statsData])

  const handlePeriodChange = useCallback((value: string) => {
    if (PERIOD_OPTIONS.includes(value as PeriodOption)) {
      setSelectedPeriod(value as PeriodOption)
    }
  }, [])

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as TabOption)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <Select value={selectedPeriod} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-32 glass-surface border-none shadow-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="year">本年</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" className="glass-surface border-none shadow-none">
            <Filter className="mr-2 h-4 w-4" />
            筛选
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportData}
            className="glass-surface border-none shadow-none"
          >
            <Download className="mr-2 h-4 w-4" />
            导出
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareData}
            className="glass-surface border-none shadow-none"
          >
            <Share2 className="mr-2 h-4 w-4" />
            分享
          </Button>
        </div>
      </div>

      <DashboardStats data={statsData} />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="glass-surface grid w-full grid-cols-3 gap-2 border-none p-2">
          <TabsTrigger
            value="overview"
            className="rounded-xl py-2 text-sm font-medium data-[state=active]:btn-gradient data-[state=active]:text-white"
          >
            概览
          </TabsTrigger>
          <TabsTrigger
            value="charts"
            className="rounded-xl py-2 text-sm font-medium data-[state=active]:btn-gradient data-[state=active]:text-white"
          >
            图表
          </TabsTrigger>
          <TabsTrigger
            value="insights"
            className="rounded-xl py-2 text-sm font-medium data-[state=active]:btn-gradient data-[state=active]:text-white"
          >
            洞察
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <DashboardCharts
            emotionData={dashboardData.emotionData}
            dailyData={dashboardData.dailyData}
            timeDistribution={dashboardData.timeDistribution}
          />
        </TabsContent>

        <TabsContent value="charts" className="space-y-6">
          <DashboardCharts
            emotionData={dashboardData.emotionData}
            dailyData={dashboardData.dailyData}
            timeDistribution={dashboardData.timeDistribution}
          />
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <DashboardInsights data={dashboardData} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default OptimizedDashboard

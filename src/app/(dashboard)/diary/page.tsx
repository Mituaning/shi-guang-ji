'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BookOpen, ChevronLeft, ChevronRight, PenSquare, Search } from 'lucide-react'

import '@/styles/auth.css'

import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { OptimizedDiaryList } from '@/components/diary/OptimizedDiaryList'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useDiaryStore, diaryUtils } from '@/stores/diaryStore'

function DiaryLoadingSkeleton() {
  return (
    <GlassSection title="我的日记" description="加载中，请稍候..." glassStrength="soft">
      <div className="grid gap-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="glass-surface animate-pulse p-6">
            <div className="h-6 w-1/3 rounded bg-white/30" />
            <div className="mt-4 space-y-2">
              <div className="h-4 w-full rounded bg-white/20" />
              <div className="h-4 w-5/6 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    </GlassSection>
  )
}

export default function DiaryPage() {
  const { user } = useAuthStore()
  const {
    diaries,
    loading,
    searchQuery,
    currentPage,
    totalCount,
    pageSize,
    getDiaries,
    searchDiaries,
    setSearchQuery,
    nextPage,
    prevPage,
  } = useDiaryStore()

  const [localSearchQuery, setLocalSearchQuery] = useState('')

  useEffect(() => {
    if (user) {
      getDiaries()
    }
  }, [user, getDiaries])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const listHeight = useMemo(() => {
    if (diaries.length === 0) {
      return 400
    }
    const estimatedHeight = diaries.length * 220
    return Math.min(800, Math.max(360, estimatedHeight))
  }, [diaries.length])

  const statsSummary = useMemo(() => {
    if (!diaries.length) {
      return []
    }

    const total = diaries.length
    const now = new Date()
    const thisMonth = diaries.filter((diary) => {
      const date = new Date(diary.created_at)
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
    }).length

    const averageWords = Math.round(
      diaries.reduce((sum, diary) => sum + diaryUtils.getWordCount(diary.content), 0) / Math.max(1, total)
    )

    const latestDiary = diaries[0]
    const firstDiary = diaries[diaries.length - 1]
    const spanDays =
      latestDiary && firstDiary
        ? Math.max(
            1,
            Math.round(
              (new Date(latestDiary.created_at).getTime() - new Date(firstDiary.created_at).getTime()) /
                (1000 * 60 * 60 * 24)
            ) + 1
          )
        : 0

    return [
      { label: '总日记数', value: total.toString(), accent: 'text-gradient-primary' },
      { label: '本月日记', value: thisMonth.toString(), accent: 'text-emerald-500' },
      { label: '平均字数', value: averageWords.toString(), accent: 'text-blue-500' },
      { label: '坚持天数', value: spanDays.toString(), accent: 'text-blue-500' },
    ]
  }, [diaries])

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault()
    setSearchQuery(localSearchQuery)
    searchDiaries(localSearchQuery)
  }

  const clearSearch = () => {
    setLocalSearchQuery('')
    setSearchQuery('')
    getDiaries()
  }

  const listTitle = searchQuery ? `搜索结果（${totalCount}）` : '日记列表'
  const listDescription = searchQuery ? `查询关键词：“${searchQuery}”` : '按时间倒序展示最近的记录'
  const hasMultiplePages = totalPages > 1

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="diary" className="z-0" />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <PenSquare className="h-5 w-5 text-primary" />
                我的日记
              </span>
            }
            description="集中记录灵感、心情与重要片段，让写作成为习惯"
            actions={
              <Button className="btn-gradient" asChild>
                <Link href="/diary/new">
                  <PenSquare className="mr-2 h-4 w-4" />
                  写新日记
                </Link>
              </Button>
            }
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              支持关键词搜索、分页浏览与快速编辑，让你随时查看自己的成长轨迹。
            </p>
          </GlassSection>

          <GlassSection
            title="搜索与筛选"
            description="输入标题或正文关键字，快速定位目标日记"
            actions={
              searchQuery ? (
                <Button variant="outline" size="sm" onClick={clearSearch}>
                  清除搜索
                </Button>
              ) : null
            }
          >
            <form onSubmit={handleSearch} className="glass-surface flex flex-col gap-3 p-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="搜索日记标题或内容"
                  value={localSearchQuery}
                  onChange={(event) => setLocalSearchQuery(event.target.value)}
                  className="auth-input h-11 pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="btn-gradient px-5">
                  搜索
                </Button>
                {searchQuery && (
                  <Button type="button" variant="outline" onClick={clearSearch}>
                    清除
                  </Button>
                )}
              </div>
            </form>
            {searchQuery && !loading && (
              <p className="text-sm text-muted-foreground">
                搜索 “{searchQuery}”，共找到 {totalCount} 条结果。
              </p>
            )}
          </GlassSection>

          {loading ? (
            <DiaryLoadingSkeleton />
          ) : (
            <GlassSection title={listTitle} description={listDescription}>
              {diaries.length === 0 ? (
                <div className="glass-surface flex flex-col items-center gap-4 px-6 py-12 text-center">
                  <BookOpen className="h-12 w-12 text-primary" />
                  <p className="text-lg font-medium text-gradient-primary">还没有日记</p>
                  <p className="text-sm text-muted-foreground">现在就写下第一篇，记录今天的心情吧！</p>
                  <Button className="btn-gradient" asChild>
                    <Link href="/diary/new">
                      <PenSquare className="mr-2 h-4 w-4" />
                      写第一篇日记
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="glass-surface p-0">
                    <OptimizedDiaryList diaries={diaries} containerHeight={listHeight} loading={loading} />
                  </div>

                  {hasMultiplePages && (
                    <div className="glass-surface mt-6 flex flex-col gap-3 px-4 py-3 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
                      <span>
                        第 {currentPage} / {totalPages} 页，合计 {totalCount} 条记录
                      </span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={prevPage} disabled={currentPage === 1}>
                          <ChevronLeft className="mr-2 h-4 w-4" />上一页
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={nextPage}
                          disabled={currentPage === totalPages}
                        >
                          下一页<ChevronRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </GlassSection>
          )}

          {statsSummary.length > 0 && (
            <GlassSection title="写作统计" description="概览近期创作产出与坚持情况">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {statsSummary.map((item) => (
                  <div key={item.label} className="glass-surface p-6 text-center">
                    <p className={cn('text-3xl font-semibold', item.accent)}>{item.value}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
            </GlassSection>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { BookOpen, Calendar, ChevronLeft, ChevronRight, Edit, PenSquare, Search } from 'lucide-react'

import '@/styles/auth.css'

import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useDiaryStore, diaryUtils } from '@/stores/diaryStore'

function DiaryLoadingSkeleton() {
  return (
    <GlassSection title="我的日记" description="加载中，请稍候…" glassStrength="soft">
      <div className="grid gap-4">
        {[...Array(3)].map((_, index) => (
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

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const statsSummary = useMemo(() => {
    if (!diaries.length) {
      return []
    }

    const total = diaries.length
    const thisMonth = diaries.filter((diary) => {
      const date = new Date(diary.created_at)
      const now = new Date()
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
    }).length

    const averageWords = Math.round(
      diaries.reduce((sum, diary) => sum + diaryUtils.getWordCount(diary.content), 0) /
        Math.max(1, total)
    )

    const latestDiary = diaries[0]
    const firstDiary = diaries[diaries.length - 1]
    const writingSpanDays = latestDiary && firstDiary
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
      { label: '坚持天数', value: writingSpanDays.toString(), accent: 'text-blue-500' },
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
  const listDescription = searchQuery
    ? `查询关键词：“${searchQuery}”`
    : '按时间倒序展示最近的记录'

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
            description="将灵感、情绪与故事记录在此，构建专属的时光档案。"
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
              支持关键字搜索、分页浏览与快捷编辑，轻松管理你所有的文字作品。
            </p>
          </GlassSection>

          <GlassSection
            title="搜索与筛选"
            description="支持按标题或内容关键字检索，回车即可发起搜索。"
            actions={
              searchQuery ? (
                <Button variant="outline" size="sm" onClick={clearSearch}>
                  清除搜索
                </Button>
              ) : null
            }
          >
            <form
              onSubmit={handleSearch}
              className="glass-surface flex flex-col gap-3 p-4 md:flex-row md:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="搜索日记标题或内容…"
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
                  <p className="text-sm text-muted-foreground">
                    现在就写下第一篇，开启 Tsuki 的旅程。
                  </p>
                  <Button className="btn-gradient" asChild>
                    <Link href="/diary/new">
                      <PenSquare className="mr-2 h-4 w-4" />
                      写第一篇日记
                    </Link>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-4">
                    {diaries.map((diary) => (
                      <div
                        key={diary.id}
                        className="glass-surface px-6 py-5 transition-transform duration-200 hover:-translate-y-1"
                      >
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <Link
                              href={`/diary/${diary.id}`}
                              className="block text-lg font-semibold text-gradient-primary line-clamp-1"
                            >
                              {diary.title || '无标题日记'}
                            </Link>
                            <p className="text-sm text-muted-foreground line-clamp-3">
                              {diaryUtils.getExcerpt(diary.content)}
                            </p>
                          </div>
                          <div className="flex flex-shrink-0 items-start gap-3 text-sm text-muted-foreground md:flex-col md:items-end">
                            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gradient-primary">
                              <Calendar className="h-3.5 w-3.5" />
                              {diaryUtils.formatDate(diary.created_at)}
                            </span>
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/diary/${diary.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                编辑
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {totalPages > 1 && (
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
            <GlassSection title="写作统计" description="一目了然掌握近期创作情况。">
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

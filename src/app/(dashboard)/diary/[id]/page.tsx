'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Calendar, Clock, Edit, FileText, Loader2, Trash2 } from 'lucide-react'

import '@/styles/auth.css'

import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { useAuthStore } from '@/stores/authStore'
import { diaryUtils, useDiaryStore } from '@/stores/diaryStore'

export default function DiaryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const { toast } = useToast()
  const { currentDiary, loading, error, getDiary, deleteDiary, setError } = useDiaryStore()

  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const diaryId = useMemo(() => parseInt(params.id as string, 10), [params.id])

  useEffect(() => {
    if (user && diaryId) {
      getDiary(diaryId)
    }
  }, [user, diaryId, getDiary])

  useEffect(() => {
    if (error) {
      toast({ title: '加载失败', description: error, variant: 'destructive' })
      setError(null)
    }
  }, [error, toast, setError])

  const handleDelete = async () => {
    if (!currentDiary) return

    try {
      setDeleting(true)
      const { error: deleteError } = await deleteDiary(currentDiary.id)

      if (deleteError) {
        toast({
          title: '删除失败',
          description: deleteError.message || '删除日记时出现错误',
          variant: 'destructive',
        })
      } else {
        toast({ title: '删除成功', description: '日记已成功删除' })
        router.push('/diary')
      }
    } catch {
      toast({ title: '删除失败', description: '删除日记时出现错误', variant: 'destructive' })
    } finally {
      setDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  const headerActions = (
    <div className="flex items-center gap-2">
      <Button variant="outline" asChild>
        <Link href="/diary">返回列表</Link>
      </Button>
      {currentDiary && (
        <>
          <Button variant="outline" asChild>
            <Link href={`/diary/${currentDiary.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />编辑
            </Link>
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            disabled={deleting}
          >
            {deleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
            删除
          </Button>
        </>
      )}
    </div>
  )

  if (loading) {
    return (
      <DashboardLayout>
        <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
          <OrbLayer preset="diary" className="z-0" disableAnimations />
          <div className="relative z-10 flex flex-col gap-6">
            <GlassSection title="日记详情" description="加载中，请稍候…" actions={headerActions} glassStrength="soft">
              <div className="glass-surface animate-pulse space-y-4 p-6">
                <div className="h-8 w-2/3 rounded bg-white/30" />
                <div className="space-y-2">
                  <div className="h-4 rounded bg-white/20" />
                  <div className="h-4 w-5/6 rounded bg-white/20" />
                  <div className="h-4 w-4/6 rounded bg-white/10" />
                </div>
              </div>
            </GlassSection>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!currentDiary) {
    return (
      <DashboardLayout>
        <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
          <OrbLayer preset="diary" className="z-0" disableAnimations />
          <div className="relative z-10 flex flex-col gap-6">
            <GlassSection title="日记详情" description="未找到对应的日记记录。" actions={headerActions} glassStrength="soft">
              <div className="glass-surface flex flex-col items-center gap-3 px-6 py-10 text-center">
                <FileText className="h-12 w-12 text-primary" />
                <p className="text-lg font-medium text-gradient-primary">日记不存在</p>
                <p className="text-sm text-muted-foreground">可能已被删除或链接失效。</p>
                <Button className="btn-gradient" asChild>
                  <Link href="/diary">返回日记列表</Link>
                </Button>
              </div>
            </GlassSection>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const wordCount = diaryUtils.getWordCount(currentDiary.content)
  const readingTime = diaryUtils.getReadingTime(currentDiary.content)
  const updatedLabel = currentDiary.updated_at !== currentDiary.created_at
    ? `最后更新：${new Date(currentDiary.updated_at).toLocaleString('zh-CN')}`
    : null

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="diary" className="z-0" />

        <div className="relative z-10 flex flex-col gap-8">
          <GlassSection
            title={currentDiary.title || '无标题日记'}
            description="回顾这一日的所思所想。"
            actions={headerActions}
            glassStrength="soft"
          >
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {diaryUtils.formatDate(currentDiary.created_at)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4" />
                约 {readingTime} 分钟阅读
              </span>
              <span className="inline-flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {wordCount} 字
              </span>
              {updatedLabel && <span className="text-xs text-muted-foreground">{updatedLabel}</span>}
            </div>
          </GlassSection>

          <GlassSection title="正文内容" description="富文本内容保持原格式呈现。">
            <div className="glass-surface p-6">
              <div
                className="prose prose-sm max-w-none md:prose-lg lg:prose-xl"
                dangerouslySetInnerHTML={{ __html: currentDiary.content }}
              />
            </div>
          </GlassSection>
        </div>

        <ConfirmDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          title="删除日记"
          description={`确定要删除日记“${currentDiary.title}”吗？此操作无法撤销。`}
          confirmText="删除"
          cancelText="取消"
          onConfirm={handleDelete}
          variant="destructive"
        />
      </div>
    </DashboardLayout>
  )
}

'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Image,
  Search,
  Upload,
  Video,
  Volume2,
  FileText,
  AlertCircle,
} from 'lucide-react'

import '@/styles/auth.css'

import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { FileUpload } from '@/components/media/FileUpload'
import { MediaGrid } from '@/components/media/MediaGrid'
import { MediaPreviewDialog } from '@/components/media/MediaPreviewDialog'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { useMediaStore, mediaUtils } from '@/stores/mediaStore'
import type { MediaFile } from '@/types/database'

const typeOptions = [
  { value: 'all', label: '全部文件', icon: FileText },
  { value: 'image', label: '图片', icon: Image },
  { value: 'video', label: '视频', icon: Video },
  { value: 'audio', label: '音频', icon: Volume2 },
]

export default function MediaPage() {
  const { toast } = useToast()
  const { user } = useAuthStore()
  const {
    mediaFiles,
    loading,
    error,
    searchQuery,
    selectedType,
    currentPage,
    totalCount,
    pageSize,
    getMediaFiles,
    searchFiles,
    filterByType,
    deleteFile,
    setSearchQuery,
    setError,
    nextPage,
    prevPage,
  } = useMediaStore()

  const [localSearchQuery, setLocalSearchQuery] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)

  useEffect(() => {
    if (user) {
      getMediaFiles()
    }
  }, [user, getMediaFiles])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault()
    setSearchQuery(localSearchQuery)
    searchFiles(localSearchQuery)
  }

  const clearSearch = () => {
    setLocalSearchQuery('')
    setSearchQuery('')
    getMediaFiles()
  }

  const handleTypeFilter = (type: string) => {
    filterByType(type)
  }

  const handleUploadComplete = () => {
    setShowUpload(false)
    getMediaFiles()
  }

  const handleFileDelete = async (file: MediaFile) => {
    const { error } = await deleteFile(file.id)
    if (error) {
      toast({ title: '删除失败', description: error.message || '删除文件时出现错误', variant: 'destructive' })
    } else {
      toast({ title: '删除成功', description: '文件已成功删除' })
    }
  }

  const handleFileSelect = useCallback(
    (file: MediaFile) => {
      const index = mediaFiles.findIndex((item) => item.id === file.id)
      setPreviewIndex(index >= 0 ? index : 0)
    },
    [mediaFiles]
  )

  const previewFile = useMemo(() => {
    if (previewIndex === null) return null
    return mediaFiles[previewIndex] ?? null
  }, [previewIndex, mediaFiles])

  const goPrev = useCallback(() => {
    setPreviewIndex((prev) => (prev === null || prev <= 0 ? prev : prev - 1))
  }, [])

  const goNext = useCallback(() => {
    setPreviewIndex((prev) => {
      if (prev === null) return prev
      if (prev >= mediaFiles.length - 1) return prev
      return prev + 1
    })
  }, [mediaFiles.length])

  const closePreview = useCallback(() => {
    setPreviewIndex(null)
  }, [])

  const statSummary = useMemo(() => {
    if (!mediaFiles.length) return []

    const imageCount = mediaFiles.filter((file) => mediaUtils.isImage(file.mime_type)).length
    const videoCount = mediaFiles.filter((file) => mediaUtils.isVideo(file.mime_type)).length
    const totalSize = mediaFiles.reduce((sum, file) => sum + (file.file_size || 0), 0)

    return [
      { label: '总文件数', value: totalCount.toString(), accent: 'text-gradient-primary' },
      { label: '图片', value: imageCount.toString(), accent: 'text-blue-500' },
      { label: '视频', value: videoCount.toString(), accent: 'text-blue-500' },
      { label: '存储总量', value: mediaUtils.formatFileSize(totalSize), accent: 'text-emerald-500' },
    ]
  }, [mediaFiles, totalCount])

  return (
    <DashboardLayout>
      <div className="relative overflow-hidden rounded-[32px] bg-transparent app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
        <OrbLayer preset="media" className="z-0" />

        <div className="relative z-10 flex flex-col gap-10">
          <GlassSection
            title={
              <span className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-primary" />
                媒体库
              </span>
            }
            description="集中管理所有图片、视频等素材，支持快速上传与预览。"
            actions={
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setShowUpload(true)}>
                  上传文件
                </Button>
                <Button className="btn-gradient" asChild>
                  <Link href="/media">刷新</Link>
                </Button>
              </div>
            }
            glassStrength="soft"
          >
            <p className="text-sm text-muted-foreground md:text-base">
              支持关键字搜索、类型过滤与灯箱预览，帮助你快速定位素材、管理存储空间。
            </p>
          </GlassSection>

          <GlassSection title="搜索与筛选" description="根据文件名、标签或类型过滤媒体内容。">
            <div className="glass-surface flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
              <form onSubmit={handleSearch} className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="搜索文件名称或描述…"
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

              <Select value={selectedType} onValueChange={handleTypeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="文件类型" />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center">
                        <option.icon className="mr-2 h-4 w-4" />
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(searchQuery || selectedType !== 'all') && !loading && (
              <p className="text-sm text-muted-foreground">
                {searchQuery && `搜索 “${searchQuery}”`}
                {searchQuery && selectedType !== 'all' && '，'}
                {selectedType !== 'all' && `筛选 “${typeOptions.find((item) => item.value === selectedType)?.label}”`}
                ，共 {totalCount} 个文件
              </p>
            )}
          </GlassSection>

          {/* 错误提示 */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>媒体库错误</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setError(null)
                  getMediaFiles()
                }}
              >
                重试
              </Button>
            </Alert>
          )}

          <GlassSection title="文件列表" description="点击卡片即可进入灯箱预览，支持键盘左右键切换。">
            <div className={cn('min-h-[280px] rounded-[28px] border border-white/15 p-2', loading && 'animate-pulse')}>
              <MediaGrid
                files={mediaFiles}
                onFileDelete={handleFileDelete}
                onFileSelect={handleFileSelect}
                selectable={false}
                selectedFiles={[]}
                onSelectionChange={() => {}}
                className="glass-surface"
              />
            </div>

            {totalPages > 1 && (
              <div className="glass-surface mt-6 flex flex-col gap-3 px-4 py-3 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
                <span>
                  第 {currentPage} / {totalPages} 页，合计 {totalCount} 个文件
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
          </GlassSection>

          {statSummary.length > 0 && (
            <GlassSection title="存储统计" description="了解当前的文件构成与空间使用情况。">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {statSummary.map((item) => (
                  <div key={item.label} className="glass-surface p-6 text-center">
                    <p className={cn('text-3xl font-semibold', item.accent)}>{item.value}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>
            </GlassSection>
          )}
        </div>

        <FileUpload open={showUpload} onOpenChange={setShowUpload} onUploadComplete={handleUploadComplete} />

        <MediaPreviewDialog
          file={previewFile}
          open={previewFile !== null}
          onOpenChange={(open) => {
            if (!open) {
              closePreview()
            }
          }}
          hasPrev={previewIndex !== null && previewIndex > 0}
          hasNext={previewIndex !== null && previewIndex < mediaFiles.length - 1}
          onPrev={goPrev}
          onNext={goNext}
        />
      </div>
    </DashboardLayout>
  )
}

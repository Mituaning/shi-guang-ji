'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { MediaFile } from '@/types/media'
import { mediaUtils } from '@/stores/mediaStore'
import {
  Download,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  FileText
} from 'lucide-react'
import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface MediaPreviewDialogProps {
  file: MediaFile | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onPrev?: () => void
  onNext?: () => void
  hasPrev?: boolean
  hasNext?: boolean
}

interface DimensionsInfo {
  width: number
  height: number
}

interface VideoMeta extends DimensionsInfo {
  duration: number
}

export function MediaPreviewDialog({
  file,
  open,
  onOpenChange,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false
}: MediaPreviewDialogProps) {
  const previewRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [imageDimensions, setImageDimensions] = useState<DimensionsInfo | null>(null)
  const [videoMeta, setVideoMeta] = useState<VideoMeta | null>(null)

  const isImage = file ? mediaUtils.isImage(file.mime_type) : false
  const isVideo = file ? mediaUtils.isVideo(file.mime_type) : false
  const formattedSize = file?.file_size ? mediaUtils.formatFileSize(file.file_size) : '未知'
  const formattedDate = file?.created_at ? mediaUtils.formatDateTime(file.created_at) : '未知'

  useEffect(() => {
    if (!file || !isImage) {
      setImageDimensions(null)
      return
    }

    let cancelled = false
    const img = new window.Image()
    img.src = file.file_url || file.file_path
    img.onload = () => {
      if (!cancelled) {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight })
      }
    }
    img.onerror = () => {
      if (!cancelled) {
        setImageDimensions(null)
      }
    }
    return () => {
      cancelled = true
    }
  }, [file, isImage])

  useEffect(() => {
    if (!file || !isVideo) {
      setVideoMeta(null)
      return
    }

    const handleLoaded = () => {
      if (videoRef.current) {
        setVideoMeta({
          width: videoRef.current.videoWidth,
          height: videoRef.current.videoHeight,
          duration: videoRef.current.duration
        })
      }
    }

    const element = videoRef.current
    if (element) {
      element.addEventListener('loadedmetadata', handleLoaded)
    }

    return () => {
      if (element) {
        element.removeEventListener('loadedmetadata', handleLoaded)
      }
    }
  }, [file, isVideo])

  const handleDownload = useCallback(async () => {
    if (!file) return
    try {
      const response = await fetch(file.file_url || file.file_path)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = file.filename
      document.body.appendChild(anchor)
      anchor.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(anchor)
    } catch (error) {
      console.error('下载失败:', error)
    }
  }, [file])

  const toggleFullscreen = useCallback(() => {
    const element = previewRef.current
    if (!element) return

    if (!document.fullscreenElement) {
      element.requestFullscreen().then(() => setIsFullscreen(true)).catch(error => {
        console.error('进入全屏失败:', error)
      })
    } else {
      document.exitFullscreen().catch(error => {
        console.error('退出全屏失败:', error)
      })
    }
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  const metadataItems = useMemo(() => {
    if (!file) return []

    const items: Array<{ label: string; value: string }> = [
      { label: '文件名', value: file.filename },
      { label: '文件类型', value: file.mime_type },
      { label: '文件大小', value: formattedSize },
      { label: '上传时间', value: formattedDate }
    ]

    if (isImage && imageDimensions) {
      items.push(
        { label: '分辨率', value: `${imageDimensions.width} × ${imageDimensions.height}` }
      )
    }

    if (isVideo && videoMeta) {
      const duration = mediaUtils.formatDuration(videoMeta.duration)
      items.push(
        { label: '视频尺寸', value: `${videoMeta.width} × ${videoMeta.height}` },
        { label: '时长', value: duration }
      )
    }

    return items
  }, [file, formattedDate, formattedSize, imageDimensions, isImage, isVideo, videoMeta])

  const renderPreviewContent = () => {
    if (!file) {
      return (
        <div className="flex h-full items-center justify-center bg-muted">
          <p className="text-muted-foreground">未选择文件</p>
        </div>
      )
    }

    if (isImage) {
      return (
        <Image
          src={file.file_url || file.file_path}
          alt={file.filename}
          fill
          className="object-contain"
          priority
        />
      )
    }

    if (isVideo) {
      return (
        <video
          ref={videoRef}
          src={file.file_url || file.file_path}
          controls
          className="h-full w-full"
        />
      )
    }

    return (
      <div className="flex h-full w-full flex-col items-center justify-center space-y-4">
        <div className="rounded-full bg-muted p-4">
          <FileText className="h-10 w-10 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold">暂不支持在线预览</p>
          <p className="text-sm text-muted-foreground">
            可使用下方按钮下载后查看。
          </p>
        </div>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl overflow-hidden border-0 p-0 shadow-lg">
        <DialogHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
          <div>
            <DialogTitle className="text-xl font-semibold">
              媒体预览
            </DialogTitle>
            {file && (
              <p className="mt-1 text-sm text-muted-foreground">
                {file.filename}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!file}
            >
              <Download className="mr-2 h-4 w-4" /> 下载
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleFullscreen}
              disabled={!file}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="mr-2 h-4 w-4" /> 退出全屏
                </>
              ) : (
                <>
                  <Maximize2 className="mr-2 h-4 w-4" /> 全屏预览
                </>
              )}
            </Button>
          </div>
        </DialogHeader>

        <div className="grid gap-6 px-6 pb-6 pt-4 lg:grid-cols-[2fr_1fr]">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-black" ref={previewRef}>
            {renderPreviewContent()}

            {hasPrev && (
              <button
                type="button"
                className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
                onClick={onPrev}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {hasNext && (
              <button
                type="button"
                className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
                onClick={onNext}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="space-y-4">
            {file && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isImage ? 'default' : 'secondary'}>
                  {isImage ? '图片' : isVideo ? '视频' : '文件'}
                </Badge>
                <Badge variant="outline">{file.mime_type}</Badge>
              </div>
            )}

            <Separator />

            <Card className="border-muted">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-muted-foreground">媒体信息</h3>
                <div className="mt-3 space-y-2">
                  {metadataItems.map(item => (
                    <div key={item.label} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{item.label}</span>
                      <span className="truncate pl-4 text-right font-medium text-foreground">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {file?.metadata && (
              <Card className="border-muted">
                <CardContent className="p-4">
                  <h3 className="text-sm font-semibold text-muted-foreground">扩展元数据</h3>
                  <div className="mt-3 max-h-32 overflow-auto rounded bg-muted/40 p-2">
                    <pre className="whitespace-pre-wrap text-xs text-muted-foreground">
                      {JSON.stringify(file.metadata, null, 2)}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default MediaPreviewDialog

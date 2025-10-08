'use client'

import { useMemo } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useCheckInStore } from '@/stores/checkInStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useMediaStore } from '@/stores/mediaStore'
import { useDataStore } from '@/stores/dataStore'
import { Loading } from '@/components/common/Loading'

export function GlobalLoadingIndicator() {
  const authInitializing = useAuthStore(state => state.loading)
  const checkInLoading = useCheckInStore(state => state.loading)
  const diaryLoading = useDiaryStore(state => state.loading)
  const mediaLoading = useMediaStore(state => state.loading)
  const mediaUploading = useMediaStore(state => state.uploading)
  const dataLoading = useDataStore(state => state.loading)
  const dataExporting = useDataStore(state => state.exporting)
  const dataImporting = useDataStore(state => state.importing)

  const activeState = useMemo(() => {
    const states: Array<{ active: boolean; message: string }> = [
      { active: authInitializing, message: '正在初始化会话...' },
      { active: checkInLoading, message: '正在处理打卡数据...' },
      { active: diaryLoading, message: '正在加载日记内容...' },
      { active: mediaUploading, message: '正在上传媒体文件...' },
      { active: mediaLoading, message: '正在加载媒体库...' },
      { active: dataExporting, message: '正在导出数据...' },
      { active: dataImporting, message: '正在导入数据...' },
      { active: dataLoading, message: '正在处理数据请求...' },
    ]

    return states.find(state => state.active) ?? null
  }, [
    authInitializing,
    checkInLoading,
    diaryLoading,
    mediaUploading,
    mediaLoading,
    dataExporting,
    dataImporting,
    dataLoading
  ])

  if (!activeState) {
    return null
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center">
      <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-border bg-background/90 px-5 py-4 shadow-lg backdrop-blur">
        <Loading size="sm" />
        <p className="text-sm font-medium text-muted-foreground whitespace-nowrap">
          {activeState.message}
        </p>
      </div>
    </div>
  )
}

export default GlobalLoadingIndicator

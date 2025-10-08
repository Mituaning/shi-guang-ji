'use client'

import { useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { useCheckInStore } from '@/stores/checkInStore'
import { useDiaryStore } from '@/stores/diaryStore'
import { useMediaStore } from '@/stores/mediaStore'
import { useDataStore } from '@/stores/dataStore'

export function GlobalErrorNotifier() {
  const { toast } = useToast()

  const checkInError = useCheckInStore(state => state.error)
  const clearCheckInError = useCheckInStore(state => state.setError)

  const diaryError = useDiaryStore(state => state.error)
  const clearDiaryError = useDiaryStore(state => state.setError)

  const mediaError = useMediaStore(state => state.error)
  const clearMediaError = useMediaStore(state => state.setError)

  const dataError = useDataStore(state => state.error)
  const clearDataError = useDataStore(state => state.setError)

  useEffect(() => {
    if (!checkInError) return
    toast({
      title: '打卡操作失败',
      description: checkInError,
      variant: 'destructive'
    })
    clearCheckInError(null)
  }, [checkInError, clearCheckInError, toast])

  useEffect(() => {
    if (!diaryError) return
    toast({
      title: '日记操作失败',
      description: diaryError,
      variant: 'destructive'
    })
    clearDiaryError(null)
  }, [diaryError, clearDiaryError, toast])

  useEffect(() => {
    if (!mediaError) return
    toast({
      title: '媒体库异常',
      description: mediaError,
      variant: 'destructive'
    })
    clearMediaError(null)
  }, [mediaError, clearMediaError, toast])

  useEffect(() => {
    if (!dataError) return
    toast({
      title: '数据导入/导出失败',
      description: dataError,
      variant: 'destructive'
    })
    clearDataError(null)
  }, [dataError, clearDataError, toast])

  return null
}

export default GlobalErrorNotifier

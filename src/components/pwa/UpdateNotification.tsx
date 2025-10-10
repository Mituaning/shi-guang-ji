'use client'

import { useEffect, useState } from 'react'
import { Bell, RefreshCw, X } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { isPWAInstalled } from '@/utils/pwa-update'

interface UpdateNotificationProps {
  autoShow?: boolean
}

export function UpdateNotification({ autoShow = true }: UpdateNotificationProps) {
  const [show, setShow] = useState(false)
  const [hasNewVersion, setHasNewVersion] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (!autoShow || dismissed) return

    // 检查是否为 PWA
    const isPWA = isPWAInstalled()
    if (!isPWA) return

    // 检查是否有新版本（通过比较存储的版本号）
    const checkForUpdates = async () => {
      try {
        // 获取当前版本
        const currentVersion = localStorage.getItem('app-version') || '1.0.0'

        // 获取最新版本（这里应该从服务器获取，暂时硬编码）
        const latestVersion = '1.1.0' // 新版本号

        // 比较版本
        if (currentVersion !== latestVersion) {
          setHasNewVersion(true)
          setShow(true)
        }
      } catch (error) {
        console.error('检查更新失败:', error)
      }
    }

    // 延迟检查，避免影响首次加载
    const timer = setTimeout(() => {
      checkForUpdates()
    }, 5000)

    return () => clearTimeout(timer)
  }, [autoShow, dismissed])

  // 监听 Service Worker 更新
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        // 监听更新找到事件
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // 新的 Service Worker 已安装，显示更新提示
                setHasNewVersion(true)
                setShow(true)
              }
            })
          }
        })

        // 定期检查更新
        const checkInterval = setInterval(() => {
          registration.update()
        }, 60 * 60 * 1000) // 每小时检查一次

        return () => clearInterval(checkInterval)
      })
    }
  }, [])

  const handleDismiss = () => {
    setShow(false)
    setDismissed(true)
    // 记住用户已经知道有更新
    sessionStorage.setItem('update-dismissed', 'true')
  }

  const handleUpdate = () => {
    // 存储新版本号
    localStorage.setItem('app-version', '1.1.0')
    // 跳转到更新页面
    window.location.href = '/pwa-update'
  }

  if (!show || !hasNewVersion) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md animate-slide-in-up">
      <Alert className="border-primary/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <Bell className="h-4 w-4 text-primary mt-0.5" />
            <div className="space-y-1">
              <AlertTitle className="flex items-center gap-2">
                新版本可用
                <span className="text-xs font-normal text-muted-foreground">v1.1.0</span>
              </AlertTitle>
              <AlertDescription className="space-y-2">
                <p>Tsuki的个人空间有新版本可用，包含全新的动漫风格图标和性能优化。</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleUpdate}
                    className="flex items-center gap-1"
                  >
                    <RefreshCw className="h-3 w-3" />
                    立即更新
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                  >
                    <Link href="/pwa-update">
                      了解详情
                    </Link>
                  </Button>
                </div>
              </AlertDescription>
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 rounded-full"
            onClick={handleDismiss}
          >
            <X className="h-3 w-3" />
            <span className="sr-only">关闭</span>
          </Button>
        </div>
      </Alert>
    </div>
  )
}
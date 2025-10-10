'use client'

import { useEffect, useState, useCallback } from 'react'
import { Wifi, WifiOff, RefreshCw, AlertTriangle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface NetworkStatusProps {
  showAlert?: boolean
  autoHide?: boolean
  className?: string
}

export function NetworkStatus({
  showAlert = true,
  autoHide = true,
  className
}: NetworkStatusProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [wasOffline, setWasOffline] = useState(false)
  const [showNotification, setShowNotification] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const { toast } = useToast()

  // 检测网络状态
  const checkConnection = useCallback(async () => {
    try {
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache'
      }).catch(() => null)

      return response?.ok ?? false
    } catch {
      return false
    }
  }, [])

  useEffect(() => {
    // 初始化网络状态
    setIsOnline(navigator.onLine)

    const handleOnline = async () => {
      setIsOnline(true)

      if (wasOffline) {
        setWasOffline(false)
        setShowNotification(true)

        // 验证实际连接
        const connected = await checkConnection()

        if (connected) {
          toast({
            title: '网络已恢复',
            description: '您已重新连接到互联网',
            duration: 3000,
          })

          // 自动隐藏通知
          if (autoHide) {
            setTimeout(() => {
              setShowNotification(false)
            }, 5000)
          }

          // 触发数据同步
          window.dispatchEvent(new CustomEvent('network-reconnected'))
        } else {
          setIsOnline(false)
          toast({
            title: '连接失败',
            description: '网络似乎仍有问题，请稍后重试',
            variant: 'destructive',
            duration: 5000,
          })
        }
      }

      setRetryCount(0)
    }

    const handleOffline = () => {
      setIsOnline(false)
      setWasOffline(true)
      setShowNotification(true)

      toast({
        title: '网络连接断开',
        description: '您当前处于离线状态，部分功能可能受限',
        variant: 'destructive',
        duration: 0, // 不自动关闭
        action: (
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.location.reload()}
          >
            刷新页面
          </Button>
        ),
      })
    }

    // 监听网络状态变化
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // 定期检查实际连接（避免误报）
    const interval = setInterval(async () => {
      if (!navigator.onLine) {
        handleOffline()
        return
      }

      const connected = await checkConnection()
      if (!connected && isOnline) {
        setRetryCount(prev => prev + 1)

        if (retryCount >= 2) {
          // 多次失败后认为断网
          handleOffline()
        }
      } else if (connected && !isOnline) {
        handleOnline()
      }
    }, 30000) // 每30秒检查一次

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(interval)
    }
  }, [isOnline, wasOffline, autoHide, retryCount, checkConnection, toast])

  // 手动重试连接
  const handleRetry = async () => {
    const button = document.querySelector('[data-retry-button]') as HTMLButtonElement
    if (button) {
      button.disabled = true
    }

    const connected = await checkConnection()

    if (connected) {
      setIsOnline(true)
      setWasOffline(false)
      setShowNotification(false)
      toast({
        title: '连接成功',
        description: '网络连接已恢复',
        duration: 3000,
      })

      // 重新加载页面以同步数据
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } else {
      toast({
        title: '连接失败',
        description: '无法连接到服务器，请检查网络设置',
        variant: 'destructive',
        duration: 5000,
      })
    }

    if (button) {
      button.disabled = false
    }
  }

  if (!showAlert || (isOnline && !showNotification)) {
    return null
  }

  return (
    <div className={cn('fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4', className)}>
      {!isOnline && (
        <Alert variant="destructive" className="animate-slide-in-down">
          <WifiOff className="h-4 w-4" />
          <AlertTitle>网络连接已断开</AlertTitle>
          <AlertDescription>
            <p className="mb-2">您当前处于离线状态。您可以继续浏览已缓存的内容。</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleRetry}
                data-retry-button
                className="bg-background"
              >
                <RefreshCw className="mr-2 h-3 w-3" />
                重试连接
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowNotification(false)}
                className="bg-background"
              >
                知道了
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {isOnline && wasOffline && showNotification && (
        <Alert className="animate-slide-in-down border-green-500 bg-green-50 dark:bg-green-950">
          <Wifi className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800 dark:text-green-400">
            网络已恢复
          </AlertTitle>
          <AlertDescription className="text-green-700 dark:text-green-500">
            您已重新连接到互联网，所有功能已恢复正常。
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

// 网络状态指示器（小型版本）
export function NetworkIndicator({ className }: { className?: string }) {
  const [isOnline, setIsOnline] = useState(true)
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const checkNetwork = async () => {
    setIsChecking(true)
    try {
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache'
      })
      setIsOnline(response.ok)
    } catch {
      setIsOnline(false)
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <button
      onClick={checkNetwork}
      className={cn(
        'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
        isOnline
          ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-400'
          : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400',
        className
      )}
      disabled={isChecking}
    >
      {isChecking ? (
        <RefreshCw className="h-3 w-3 animate-spin" />
      ) : isOnline ? (
        <Wifi className="h-3 w-3" />
      ) : (
        <WifiOff className="h-3 w-3" />
      )}
      <span>{isOnline ? '在线' : '离线'}</span>
    </button>
  )
}

// 离线内容提示
export function OfflineContent({
  title = '此内容需要网络连接',
  description = '请检查您的网络连接后重试',
  showRetry = true
}: {
  title?: string
  description?: string
  showRetry?: boolean
}) {
  const [isRetrying, setIsRetrying] = useState(false)

  const handleRetry = async () => {
    setIsRetrying(true)

    // 等待一秒后重新加载
    await new Promise(resolve => setTimeout(resolve, 1000))

    if (navigator.onLine) {
      window.location.reload()
    } else {
      setIsRetrying(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <WifiOff className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 max-w-md">
        {description}
      </p>
      {showRetry && (
        <Button
          onClick={handleRetry}
          disabled={isRetrying}
          variant="outline"
        >
          {isRetrying ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              重试中...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              重试
            </>
          )}
        </Button>
      )}
    </div>
  )
}
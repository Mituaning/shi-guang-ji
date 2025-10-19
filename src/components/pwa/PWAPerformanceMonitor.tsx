'use client'

import { useEffect, useState } from 'react'
import { Gauge, Wifi, WifiOff, HardDrive, Zap, Activity, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import type { BadgeProps } from '@/components/ui/badge'

interface PerformanceMetrics {
  // 网络状态
  online: boolean
  connectionType: string
  effectiveType: string
  downlink: number
  rtt: number

  // 存储使用
  storageUsage: number
  storageQuota: number
  cacheSize: number

  // 页面性能
  loadTime: number
  domContentLoaded: number
  firstPaint: number
  firstContentfulPaint: number

  // Service Worker 状态
  swStatus: 'activated' | 'installing' | 'waiting' | 'none'
  swCacheNames: string[]
  swCacheSize: number
}

type NavigatorWithConnection = Navigator & {
  connection?: {
    type?: string
    effectiveType?: string
    downlink?: number
    rtt?: number
  }
}

type ConnectionQuality = {
  label: string
  color: NonNullable<BadgeProps['variant']>
}

export function PWAPerformanceMonitor() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    online: true,
    connectionType: 'unknown',
    effectiveType: '4g',
    downlink: 0,
    rtt: 0,
    storageUsage: 0,
    storageQuota: 0,
    cacheSize: 0,
    loadTime: 0,
    domContentLoaded: 0,
    firstPaint: 0,
    firstContentfulPaint: 0,
    swStatus: 'none',
    swCacheNames: [],
    swCacheSize: 0,
  })

  useEffect(() => {
    const collectMetrics = async () => {
      const newMetrics: Partial<PerformanceMetrics> = {}

      // 网络状态
      newMetrics.online = navigator.onLine

      // 网络信息 API
      if ('connection' in navigator) {
        const connection = (navigator as NavigatorWithConnection).connection
        if (connection) {
          newMetrics.connectionType = connection.type || 'unknown'
          newMetrics.effectiveType = connection.effectiveType || 'unknown'
          newMetrics.downlink = connection.downlink || 0
          newMetrics.rtt = connection.rtt || 0
        }
      }

      // 存储使用情况
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        try {
          const estimate = await navigator.storage.estimate()
          newMetrics.storageUsage = estimate.usage || 0
          newMetrics.storageQuota = estimate.quota || 0
        } catch (error) {
          console.error('获取存储信息失败:', error)
        }
      }

      // Service Worker 缓存
      if ('caches' in window) {
        try {
          const cacheNames = await caches.keys()
          newMetrics.swCacheNames = cacheNames

          let totalCacheSize = 0
          for (const cacheName of cacheNames) {
            const cache = await caches.open(cacheName)
            const requests = await cache.keys()

            // 估算缓存大小（简化计算）
            totalCacheSize += requests.length * 100000 // 假设每个缓存项平均 100KB
          }
          newMetrics.swCacheSize = totalCacheSize
          newMetrics.cacheSize = totalCacheSize
        } catch (error) {
          console.error('获取缓存信息失败:', error)
        }
      }

      // Service Worker 状态
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration()
        if (registration) {
          if (registration.active) {
            newMetrics.swStatus = 'activated'
          } else if (registration.installing) {
            newMetrics.swStatus = 'installing'
          } else if (registration.waiting) {
            newMetrics.swStatus = 'waiting'
          }
        }
      }

      // 页面性能指标
      if (performance && performance.timing) {
        const timing = performance.timing
        newMetrics.loadTime = timing.loadEventEnd - timing.navigationStart
        newMetrics.domContentLoaded = timing.domContentLoadedEventEnd - timing.navigationStart
      }

      // Paint 指标
      if ('PerformanceObserver' in window) {
        try {
          const paintEntries = performance.getEntriesByType('paint')
          paintEntries.forEach((entry) => {
            if (entry.name === 'first-paint') {
              newMetrics.firstPaint = entry.startTime
            } else if (entry.name === 'first-contentful-paint') {
              newMetrics.firstContentfulPaint = entry.startTime
            }
          })
        } catch (error) {
          console.error('获取性能指标失败:', error)
        }
      }

      setMetrics(prev => ({ ...prev, ...newMetrics }))
    }

    collectMetrics()

    // 监听网络状态变化
    const handleOnline = () => setMetrics(prev => ({ ...prev, online: true }))
    const handleOffline = () => setMetrics(prev => ({ ...prev, online: false }))

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // 定期更新指标
    const interval = setInterval(collectMetrics, 30000) // 每30秒更新一次

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(interval)
    }
  }, [])

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${Math.round(ms)}ms`
    return `${(ms / 1000).toFixed(2)}s`
  }

  const getConnectionQuality = (): ConnectionQuality => {
    if (!metrics.online) return { label: '离线', color: 'destructive' }
    if (metrics.effectiveType === '4g') return { label: '优秀', color: 'default' }
    if (metrics.effectiveType === '3g') return { label: '良好', color: 'secondary' }
    if (metrics.effectiveType === '2g') return { label: '较慢', color: 'outline' }
    return { label: '未知', color: 'outline' }
  }

  const getPerformanceScore = () => {
    let score = 100

    // 基于加载时间评分
    if (metrics.loadTime > 5000) score -= 30
    else if (metrics.loadTime > 3000) score -= 15
    else if (metrics.loadTime > 2000) score -= 5

    // 基于首次内容绘制评分
    if (metrics.firstContentfulPaint > 3000) score -= 20
    else if (metrics.firstContentfulPaint > 2000) score -= 10
    else if (metrics.firstContentfulPaint > 1000) score -= 5

    // 网络状态影响
    if (!metrics.online) score -= 20
    else if (metrics.effectiveType === '2g') score -= 15
    else if (metrics.effectiveType === '3g') score -= 5

    return Math.max(0, Math.min(100, score))
  }

  const performanceScore = getPerformanceScore()
  const connectionQuality = getConnectionQuality()
  const storagePercent = metrics.storageQuota > 0
    ? (metrics.storageUsage / metrics.storageQuota * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* 总体性能得分 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gauge className="h-5 w-5" />
            性能评分
          </CardTitle>
          <CardDescription>
            基于加载速度、网络状态和缓存效率的综合评分
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-4xl font-bold text-primary">
                {performanceScore}
              </span>
              <Badge
                variant={performanceScore >= 80 ? 'default' : performanceScore >= 60 ? 'secondary' : 'destructive'}
              >
                {performanceScore >= 80 ? '优秀' : performanceScore >= 60 ? '良好' : '需优化'}
              </Badge>
            </div>
            <Progress value={performanceScore} className="h-3" />

            {performanceScore < 80 && (
              <Alert>
                <AlertDescription className="text-sm">
                  {performanceScore < 60 && '性能较低，建议清理缓存或检查网络连接。'}
                  {performanceScore >= 60 && performanceScore < 80 && '性能良好，可通过优化网络连接进一步提升。'}
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {/* 网络状态 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {metrics.online ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              网络状态
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">连接状态</span>
              <Badge variant={connectionQuality.color}>
                {connectionQuality.label}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">连接类型</span>
              <span>{metrics.connectionType}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">有效速度</span>
              <span>{metrics.effectiveType.toUpperCase()}</span>
            </div>
            {metrics.downlink > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">下载速度</span>
                <span>{metrics.downlink} Mbps</span>
              </div>
            )}
            {metrics.rtt > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">延迟</span>
                <span>{metrics.rtt} ms</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 存储使用 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-4 w-4" />
              存储使用
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">已使用</span>
                <span>{formatBytes(metrics.storageUsage)}</span>
              </div>
              <Progress value={storagePercent} className="h-2" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatBytes(metrics.storageUsage)}</span>
                <span>{formatBytes(metrics.storageQuota)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">缓存大小</span>
              <span>{formatBytes(metrics.cacheSize)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">缓存数量</span>
              <span>{metrics.swCacheNames.length} 个</span>
            </div>
          </CardContent>
        </Card>

        {/* 加载性能 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              加载性能
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">页面加载</span>
              <span className={metrics.loadTime < 2000 ? 'text-green-600' : metrics.loadTime < 4000 ? 'text-yellow-600' : 'text-red-600'}>
                {formatTime(metrics.loadTime)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">DOM 就绪</span>
              <span>{formatTime(metrics.domContentLoaded)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">首次绘制</span>
              <span>{formatTime(metrics.firstPaint)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">首次内容绘制</span>
              <span className={metrics.firstContentfulPaint < 1500 ? 'text-green-600' : metrics.firstContentfulPaint < 3000 ? 'text-yellow-600' : 'text-red-600'}>
                {formatTime(metrics.firstContentfulPaint)}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Service Worker 状态 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Service Worker
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">状态</span>
              <Badge variant={metrics.swStatus === 'activated' ? 'default' : 'secondary'}>
                {metrics.swStatus === 'activated' ? '已激活' :
                 metrics.swStatus === 'installing' ? '安装中' :
                 metrics.swStatus === 'waiting' ? '等待中' : '未安装'}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">缓存策略</span>
              <span>网络优先</span>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">缓存列表：</span>
              <div className="space-y-1">
                {metrics.swCacheNames.map((name, index) => (
                  <div key={index} className="text-xs font-mono bg-muted px-2 py-1 rounded">
                    {name}
                  </div>
                ))}
                {metrics.swCacheNames.length === 0 && (
                  <div className="text-xs text-muted-foreground">无缓存</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 优化建议 */}
      {performanceScore < 80 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              优化建议
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {metrics.loadTime > 3000 && (
                <li className="flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>页面加载时间较长，考虑优化资源加载或使用更快的网络连接</span>
                </li>
              )}
              {metrics.firstContentfulPaint > 2000 && (
                <li className="flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>首次内容绘制时间较长，建议优化关键渲染路径</span>
                </li>
              )}
              {storagePercent > 80 && (
                <li className="flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>存储空间使用较高，建议清理不必要的缓存</span>
                </li>
              )}
              {!metrics.online && (
                <li className="flex items-start gap-2">
                  <span className="text-red-500">•</span>
                  <span>当前处于离线状态，部分功能可能受限</span>
                </li>
              )}
              {metrics.effectiveType === '2g' && (
                <li className="flex items-start gap-2">
                  <span className="text-yellow-500">•</span>
                  <span>网络连接较慢，建议切换到更快的网络</span>
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

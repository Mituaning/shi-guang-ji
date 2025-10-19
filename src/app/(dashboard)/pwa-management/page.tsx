'use client'

import { useEffect, useState } from 'react'
import { Settings, Download, RefreshCw, Gauge, Wifi, HardDrive, Info, ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import type { BadgeProps } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { PWAPerformanceMonitor } from '@/components/pwa/PWAPerformanceMonitor'
import { InstallGuide } from '@/components/pwa/InstallGuide'
import { isPWAInstalled } from '@/utils/pwa-update'

type BadgeVariant = NonNullable<BadgeProps['variant']>

type FeatureItem = {
  icon: LucideIcon
  title: string
  description: string
  status: string
  statusColor: BadgeVariant
  action: string
  onClick?: () => void
  href?: string
  scroll?: string
}

export default function PWAManagementPage() {
  const [showInstallGuide, setShowInstallGuide] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    setIsInstalled(isPWAInstalled())
  }, [])

  const features: FeatureItem[] = [
    {
      icon: Download,
      title: '应用安装',
      description: '将Tsuki安装到您的设备',
      status: isInstalled ? '已安装' : '未安装',
      statusColor: isInstalled ? 'default' : 'secondary',
      action: '查看指南',
      onClick: () => setShowInstallGuide(true),
    },
    {
      icon: RefreshCw,
      title: 'PWA 更新',
      description: '更新应用图标和功能',
      status: '可用',
      statusColor: 'default',
      action: '前往更新',
      href: '/pwa-update',
    },
    {
      icon: Gauge,
      title: '性能监控',
      description: '查看应用性能指标',
      status: '正常',
      statusColor: 'default',
      action: '查看详情',
      scroll: 'performance',
    },
    {
      icon: Wifi,
      title: '离线支持',
      description: '没有网络也能使用',
      status: '已启用',
      statusColor: 'default',
      action: '查看配置',
      scroll: 'offline',
    },
  ]

  const offlineCapabilities = [
    { feature: '浏览已缓存内容', enabled: true },
    { feature: '查看本地日记', enabled: true },
    { feature: '查看媒体文件', enabled: true },
    { feature: '创建离线笔记', enabled: true },
    { feature: '自动同步数据', enabled: true },
  ]

  const cacheStrategies = [
    {
      type: '页面缓存',
      strategy: '网络优先',
      description: '优先从网络获取最新内容，失败时使用缓存',
      maxAge: '24小时',
    },
    {
      type: 'API 缓存',
      strategy: '网络优先',
      description: '快速超时后回退到缓存',
      maxAge: '5分钟',
    },
    {
      type: '静态资源',
      strategy: '缓存优先',
      description: 'JS/CSS 等资源优先使用缓存',
      maxAge: '30天',
    },
    {
      type: '图片资源',
      strategy: '缓存优先',
      description: '图片优先使用缓存以提升性能',
      maxAge: '30天',
    },
  ]

  const scrollToSection = (id: string) => {
    if (typeof document === 'undefined') return
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Settings className="h-8 w-8 text-primary" />
            PWA 应用管理
          </h1>
          <p className="text-muted-foreground">
            管理渐进式 Web 应用的安装、更新和性能设置
          </p>
        </div>

        {/* 状态卡片 */}
        {isInstalled && (
          <Alert className="mb-6 border-green-500 bg-green-50 dark:bg-green-950">
            <Info className="h-4 w-4 text-green-600" />
            <AlertTitle className="text-green-800 dark:text-green-400">
              PWA 已安装
            </AlertTitle>
            <AlertDescription className="text-green-700 dark:text-green-500">
              您可以从主屏幕或应用列表中直接打开Tsuki。
            </AlertDescription>
          </Alert>
        )}

        {/* 快速操作 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => {
                if (feature.onClick) {
                  feature.onClick()
                } else if (feature.scroll) {
                  scrollToSection(feature.scroll)
                }
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <feature.icon className="h-5 w-5 text-primary" />
                  <Badge variant={feature.statusColor}>
                    {feature.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {feature.description}
                </p>
                {feature.href ? (
                  <Button variant="ghost" size="sm" className="w-full" asChild>
                    <Link href={feature.href}>
                      {feature.action}
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" className="w-full">
                    {feature.action}
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 详细信息标签页 */}
        <Tabs defaultValue="performance" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="performance">性能监控</TabsTrigger>
            <TabsTrigger value="offline">离线功能</TabsTrigger>
            <TabsTrigger value="cache">缓存策略</TabsTrigger>
            <TabsTrigger value="about">关于 PWA</TabsTrigger>
          </TabsList>

          {/* 性能监控 */}
          <TabsContent value="performance" id="performance">
            <PWAPerformanceMonitor />
          </TabsContent>

          {/* 离线功能 */}
          <TabsContent value="offline" id="offline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>离线功能</CardTitle>
                <CardDescription>
                  即使没有网络连接，您也可以继续使用Tsuki
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-3">
                    {offlineCapabilities.map((capability) => (
                      <div
                        key={capability.feature}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <span className="text-sm">{capability.feature}</span>
                        <Badge variant={capability.enabled ? 'default' : 'secondary'}>
                          {capability.enabled ? '已启用' : '未启用'}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>离线数据同步</AlertTitle>
                    <AlertDescription>
                      在离线期间创建的内容会暂存在本地，一旦网络恢复，系统会自动同步到云端。
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-2">
                    <Button variant="outline" asChild>
                      <Link href="/offline">
                        查看离线页面
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>离线存储</CardTitle>
                <CardDescription>
                  了解应用的数据存储和缓存机制
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <HardDrive className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">IndexedDB</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        用于存储应用数据和离线内容
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <HardDrive className="h-4 w-4 text-primary" />
                        <span className="font-medium text-sm">Cache Storage</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        用于缓存页面和静态资源
                      </p>
                    </div>
                  </div>

                  <Alert>
                    <AlertDescription>
                      <p className="font-medium mb-1">数据保护</p>
                      <p className="text-sm">
                        所有离线数据都经过加密存储，确保您的隐私安全。
                      </p>
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 缓存策略 */}
          <TabsContent value="cache" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>缓存策略</CardTitle>
                <CardDescription>
                  了解应用如何缓存和管理资源
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cacheStrategies.map((strategy) => (
                    <div
                      key={strategy.type}
                      className="p-4 rounded-lg border bg-card"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{strategy.type}</h4>
                        <Badge variant="outline">{strategy.strategy}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {strategy.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>最大缓存时间:</span>
                        <span className="font-medium">{strategy.maxAge}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <Alert className="mt-4">
                  <Info className="h-4 w-4" />
                  <AlertTitle>智能缓存</AlertTitle>
                  <AlertDescription>
                    应用会根据使用频率和资源重要性自动调整缓存策略，确保最佳性能。
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>缓存管理</CardTitle>
                <CardDescription>
                  管理和优化应用缓存
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    如果遇到性能问题或内容更新不及时，可以尝试清除缓存。
                  </p>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={async () => {
                        if ('caches' in window) {
                          const cacheNames = await caches.keys()
                          await Promise.all(cacheNames.map(name => caches.delete(name)))
                          alert('缓存已清除，页面即将刷新')
                          setTimeout(() => window.location.reload(), 1000)
                        }
                      }}
                    >
                      清除所有缓存
                    </Button>
                    <Button variant="outline" asChild>
                      <Link href="/pwa-update">
                        强制更新应用
                      </Link>
                    </Button>
                  </div>

                  <Alert variant="destructive">
                    <AlertDescription>
                      <p className="font-medium mb-1">注意</p>
                      <p className="text-sm">
                        清除缓存会移除所有离线数据，可能需要重新下载资源。
                      </p>
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 关于 PWA */}
          <TabsContent value="about" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>什么是 PWA？</CardTitle>
                <CardDescription>
                  渐进式 Web 应用（Progressive Web App）
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm">
                    PWA 是一种结合了网页和原生应用优点的技术。它提供类似原生应用的体验，
                    同时保持 Web 的开放性和可访问性。
                  </p>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <h4 className="font-semibold mb-2">主要特性</h4>
                      <ul className="space-y-1 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>可安装到设备</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>离线访问</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>推送通知</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>快速加载</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <h4 className="font-semibold mb-2">技术优势</h4>
                      <ul className="space-y-1 text-sm">
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>无需应用商店</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>自动更新</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>跨平台兼容</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          <span>节省空间</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Tsuki PWA</AlertTitle>
                    <AlertDescription>
                      Tsuki完全支持 PWA 标准，为您提供最佳的跨平台体验。
                      无论您使用 Windows、Mac、Android 还是 iOS 设备，
                      都能获得一致且流畅的使用体验。
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>浏览器支持</CardTitle>
                <CardDescription>
                  PWA 功能的浏览器兼容性
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="p-3 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">Chrome</span>
                      <Badge>完全支持</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      推荐使用，支持所有 PWA 功能
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">Edge</span>
                      <Badge>完全支持</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      推荐使用，支持所有 PWA 功能
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">Safari</span>
                      <Badge variant="secondary">部分支持</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      支持大部分功能，推送通知受限
                    </p>
                  </div>

                  <div className="p-3 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">Firefox</span>
                      <Badge variant="secondary">部分支持</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      支持基本功能，安装受限
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* 安装指南对话框 */}
      <InstallGuide
        open={showInstallGuide}
        onOpenChange={setShowInstallGuide}
      />
    </DashboardLayout>
  )
}

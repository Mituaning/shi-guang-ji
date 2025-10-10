'use client'

import { useState, useEffect } from 'react'
import { RefreshCw, Smartphone, Monitor, CheckCircle, AlertCircle, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { isPWAInstalled, updatePWA } from '@/utils/pwa-update'

export default function PWAUpdatePage() {
  const [isInstalled, setIsInstalled] = useState(false)
  const [platform, setPlatform] = useState<'windows' | 'android' | 'ios' | 'mac' | 'unknown'>('unknown')
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<'idle' | 'updating' | 'success' | 'error'>('idle')

  useEffect(() => {
    // 检测是否已安装 PWA
    setIsInstalled(isPWAInstalled())

    // 检测平台
    const userAgent = navigator.userAgent.toLowerCase()
    if (/windows/.test(userAgent)) {
      setPlatform('windows')
    } else if (/android/.test(userAgent)) {
      setPlatform('android')
    } else if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios')
    } else if (/macintosh|mac os x/.test(userAgent)) {
      setPlatform('mac')
    }
  }, [])

  const handleUpdate = async () => {
    setIsUpdating(true)
    setUpdateStatus('updating')

    try {
      // 清除缓存
      if ('caches' in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map(name => caches.delete(name)))
      }

      // 注销 Service Worker
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        await Promise.all(registrations.map(reg => reg.unregister()))
      }

      setUpdateStatus('success')

      // 3秒后重新加载
      setTimeout(() => {
        window.location.reload()
      }, 3000)
    } catch (error) {
      console.error('更新失败:', error)
      setUpdateStatus('error')
    } finally {
      setIsUpdating(false)
    }
  }

  const getInstructions = () => {
    switch (platform) {
      case 'windows':
        return {
          title: 'Windows 更新步骤',
          steps: [
            '打开"设置" → "应用" → "应用和功能"',
            '搜索"Tsuki的个人空间"',
            '点击应用，选择"卸载"',
            '重新访问网站',
            '在浏览器地址栏右侧点击安装图标',
            '确认安装'
          ]
        }
      case 'android':
        return {
          title: 'Android 更新步骤',
          steps: [
            '长按主屏幕上的"Tsuki的个人空间"图标',
            '选择"卸载"或拖到顶部删除',
            '打开 Chrome 浏览器',
            '访问应用网站',
            '点击菜单（三个点）',
            '选择"添加到主屏幕"'
          ]
        }
      case 'ios':
        return {
          title: 'iOS/iPadOS 更新步骤',
          steps: [
            '长按主屏幕上的"Tsuki的个人空间"图标',
            '点击左上角的"×"删除',
            '打开 Safari 浏览器',
            '访问应用网站',
            '点击分享按钮',
            '选择"添加到主屏幕"'
          ]
        }
      case 'mac':
        return {
          title: 'macOS 更新步骤',
          steps: [
            '在 Chrome 中访问 chrome://apps',
            '找到"Tsuki的个人空间"应用',
            '右键选择"从 Chrome 中移除"',
            '重新访问网站',
            '点击地址栏的安装按钮',
            '确认安装'
          ]
        }
      default:
        return {
          title: '通用更新步骤',
          steps: [
            '卸载当前的 PWA 应用',
            '清除浏览器缓存',
            '重新访问应用网站',
            '重新安装 PWA',
            '享受新版本功能'
          ]
        }
    }
  }

  const instructions = getInstructions()

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <RefreshCw className="h-8 w-8 text-primary" />
            PWA 应用更新
          </h1>
          <p className="text-muted-foreground">
            更新您的Tsuki的个人空间应用，获得最新的动漫风格图标和功能改进
          </p>
        </div>

        {/* 状态提示 */}
        {isInstalled ? (
          <Alert className="mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>检测到已安装的 PWA</AlertTitle>
            <AlertDescription>
              您已经安装了Tsuki的个人空间 PWA 应用。请按照下面的步骤更新到最新版本。
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="mb-6" variant="default">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>未检测到 PWA 安装</AlertTitle>
            <AlertDescription>
              您似乎还没有安装Tsuki的个人空间 PWA。点击浏览器地址栏的安装按钮即可安装。
            </AlertDescription>
          </Alert>
        )}

        {/* 更新状态 */}
        {updateStatus === 'success' && (
          <Alert className="mb-6 border-green-500 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertTitle>更新成功！</AlertTitle>
            <AlertDescription>
              缓存已清除，页面将在3秒后自动刷新...
            </AlertDescription>
          </Alert>
        )}

        {updateStatus === 'error' && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>更新失败</AlertTitle>
            <AlertDescription>
              自动更新失败，请尝试手动更新方法。
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* 自动更新卡片 */}
          <Card>
            <CardHeader>
              <CardTitle>自动更新</CardTitle>
              <CardDescription>一键清除缓存并更新应用</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>此操作将：</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>清除所有应用缓存</li>
                  <li>注销 Service Worker</li>
                  <li>重新加载页面</li>
                </ul>
              </div>
              <Button
                onClick={handleUpdate}
                disabled={isUpdating}
                className="w-full"
              >
                {isUpdating ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    正在更新...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    立即更新
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* 手动更新卡片 */}
          <Card>
            <CardHeader>
              <CardTitle>手动更新</CardTitle>
              <CardDescription>完全重新安装获得最新版本</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <p className="font-medium">{instructions.title}</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  {instructions.steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 详细说明标签页 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>更新说明</CardTitle>
            <CardDescription>选择您的设备查看详细步骤</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="auto" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="auto">自动</TabsTrigger>
                <TabsTrigger value="windows">Windows</TabsTrigger>
                <TabsTrigger value="android">Android</TabsTrigger>
                <TabsTrigger value="ios">iOS</TabsTrigger>
                <TabsTrigger value="mac">macOS</TabsTrigger>
              </TabsList>

              <TabsContent value="auto" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold">自动更新方法</h3>
                  <p className="text-sm text-muted-foreground">
                    点击上方的"立即更新"按钮，系统会自动清除缓存并重新加载应用。
                    这是最简单快速的更新方式。
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="windows" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Monitor className="h-4 w-4" />
                    Windows 11/10 更新步骤
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium mb-1">方法 1：通过设置卸载</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>Win + I 打开设置</li>
                        <li>选择"应用" → "应用和功能"</li>
                        <li>搜索"Tsuki的个人空间"</li>
                        <li>点击三个点 → 卸载</li>
                        <li>重新访问网站安装</li>
                      </ol>
                    </div>
                    <div>
                      <p className="font-medium mb-1">方法 2：通过浏览器管理</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>在 Edge 中访问 edge://apps</li>
                        <li>找到Tsuki的个人空间应用</li>
                        <li>点击"..." → 卸载</li>
                        <li>重新访问网站安装</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="android" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    Android 更新步骤
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium mb-1">Chrome PWA 更新</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>长按主屏幕图标</li>
                        <li>选择"应用信息"</li>
                        <li>点击"卸载"</li>
                        <li>打开 Chrome，访问网站</li>
                        <li>点击菜单 → "安装应用"</li>
                        <li>点击"安装"确认</li>
                      </ol>
                    </div>
                    <div>
                      <p className="font-medium mb-1">清除 Chrome 数据（可选）</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>设置 → 应用 → Chrome</li>
                        <li>存储和缓存</li>
                        <li>清除缓存</li>
                        <li>重启 Chrome</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ios" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    iOS/iPadOS 更新步骤
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium mb-1">Safari PWA 更新</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>进入编辑主屏幕模式</li>
                        <li>点击图标左上角的"-"</li>
                        <li>确认删除</li>
                        <li>打开 Safari，访问网站</li>
                        <li>点击分享按钮（方框带箭头）</li>
                        <li>向下滑动，选择"添加到主屏幕"</li>
                        <li>点击"添加"</li>
                      </ol>
                    </div>
                    <div>
                      <p className="font-medium mb-1">清除 Safari 缓存（可选）</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>设置 → Safari</li>
                        <li>清除历史记录与网站数据</li>
                        <li>确认清除</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="mac" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Monitor className="h-4 w-4" />
                    macOS 更新步骤
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="font-medium mb-1">Chrome/Edge PWA 更新</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>在 Chrome 地址栏输入 chrome://apps</li>
                        <li>找到Tsuki的个人空间</li>
                        <li>右键 → "从 Chrome 中移除"</li>
                        <li>重新访问网站</li>
                        <li>点击地址栏右侧的安装图标</li>
                        <li>点击"安装"</li>
                      </ol>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Safari PWA 更新</p>
                      <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
                        <li>在 Dock 或启动台找到应用</li>
                        <li>右键 → 移到废纸篓</li>
                        <li>打开 Safari，访问网站</li>
                        <li>点击分享按钮</li>
                        <li>选择"添加到 Dock"</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* 更新内容说明 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>更新内容</CardTitle>
            <CardDescription>最新版本包含以下更新</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">全新动漫风格图标</p>
                  <p className="text-sm text-muted-foreground">
                    采用可爱的动漫角色作为应用图标，更加生动有趣
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">淡蓝白色主题</p>
                  <p className="text-sm text-muted-foreground">
                    整体界面采用清新的淡蓝白色调，营造宁静优雅的氛围
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">优化的 PWA 体验</p>
                  <p className="text-sm text-muted-foreground">
                    改进的 maskable 图标支持，在各种设备上显示更完美
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">性能优化</p>
                  <p className="text-sm text-muted-foreground">
                    修复了媒体库加载问题，提升了整体应用性能
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 帮助信息 */}
        <Alert className="mt-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>需要帮助？</AlertTitle>
          <AlertDescription>
            如果更新过程中遇到问题，您可以：
            <ul className="mt-2 list-disc list-inside space-y-1">
              <li>尝试使用其他浏览器</li>
              <li>清除浏览器所有缓存数据</li>
              <li>重启设备后再试</li>
              <li>查看详细的更新指南文档</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </DashboardLayout>
  )
}
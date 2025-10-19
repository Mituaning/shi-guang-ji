'use client'

import { useState, useEffect } from 'react'
import { Download, Smartphone, Monitor, Check, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

type NavigatorWithStandalone = Navigator & { standalone?: boolean }

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

type WindowWithDeferredPrompt = Window & {
  deferredPrompt?: BeforeInstallPromptEvent
}

interface InstallGuideProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
export function InstallGuide({ open = false, onOpenChange }: InstallGuideProps) {
  const [platform, setPlatform] = useState<'desktop' | 'mobile'>('desktop')
  const [browser, setBrowser] = useState<'chrome' | 'edge' | 'safari' | 'other'>('chrome')
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    // 检测平台和浏览器
    const userAgent = navigator.userAgent.toLowerCase()

    // 检测是否为移动设备
    if (/mobile|android|iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('mobile')
    }

    // 检测浏览器
    if (userAgent.includes('edg')) {
      setBrowser('edge')
    } else if (userAgent.includes('chrome')) {
      setBrowser('chrome')
    } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
      setBrowser('safari')
    } else {
      setBrowser('other')
    }

    // 检测是否已安装
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    const navigatorWithStandalone = window.navigator as NavigatorWithStandalone
    const isIOSStandalone = Boolean(navigatorWithStandalone.standalone)
    setInstalled(isStandalone || isIOSStandalone)
  }, [])

  const getInstallSteps = () => {
    if (platform === 'mobile') {
      if (browser === 'safari') {
        return [
          { icon: '1️⃣', text: '点击浏览器底部的分享按钮' },
          { icon: '2️⃣', text: '向下滑动，找到"添加到主屏幕"' },
          { icon: '3️⃣', text: '点击"添加"确认' },
          { icon: '✅', text: '从主屏幕打开应用' }
        ]
      } else {
        return [
          { icon: '1️⃣', text: '点击浏览器菜单（三个点）' },
          { icon: '2️⃣', text: '选择"添加到主屏幕"或"安装应用"' },
          { icon: '3️⃣', text: '确认安装' },
          { icon: '✅', text: '从主屏幕打开应用' }
        ]
      }
    } else {
      if (browser === 'edge' || browser === 'chrome') {
        return [
          { icon: '1️⃣', text: '查看地址栏右侧的安装图标' },
          { icon: '2️⃣', text: '点击安装图标或应用按钮' },
          { icon: '3️⃣', text: '在弹窗中点击"安装"' },
          { icon: '✅', text: '应用将添加到开始菜单或启动台' }
        ]
      } else if (browser === 'safari') {
        return [
          { icon: '1️⃣', text: '点击地址栏的分享按钮' },
          { icon: '2️⃣', text: '选择"添加到 Dock"' },
          { icon: '3️⃣', text: '确认添加' },
          { icon: '✅', text: '从 Dock 或启动台打开' }
        ]
      } else {
        return [
          { icon: '⚠️', text: '您的浏览器可能不完全支持 PWA' },
          { icon: '💡', text: '建议使用 Chrome、Edge 或 Safari' },
          { icon: '🔄', text: '或者添加书签方便访问' }
        ]
      }
    }
  }

  const features = [
    { icon: '📱', title: '原生应用体验', desc: '像本地应用一样流畅' },
    { icon: '🔄', title: '离线访问', desc: '没有网络也能使用' },
    { icon: '⚡', title: '快速加载', desc: '智能缓存，秒开页面' },
    { icon: '🔔', title: '推送通知', desc: '及时接收重要提醒' },
    { icon: '🎯', title: '快捷方式', desc: '快速访问常用功能' },
    { icon: '💾', title: '自动更新', desc: '始终使用最新版本' }
  ]

  const steps = getInstallSteps()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Download className="h-5 w-5 text-primary" />
            安装Tsuki应用
          </DialogTitle>
          <DialogDescription>
            将Tsuki安装为独立应用，获得更好的使用体验
          </DialogDescription>
        </DialogHeader>

        {installed ? (
          <Alert className="border-green-500 bg-green-50">
            <Check className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              太棒了！您已经安装了Tsuki应用。
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <AlertDescription>
              检测到您使用的是 {platform === 'mobile' ? '移动设备' : '桌面设备'} 上的 {browser === 'chrome' ? 'Chrome' : browser === 'edge' ? 'Edge' : browser === 'safari' ? 'Safari' : '浏览器'}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="guide" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="guide">安装指南</TabsTrigger>
            <TabsTrigger value="features">应用特性</TabsTrigger>
          </TabsList>

          <TabsContent value="guide" className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                {platform === 'mobile' ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                安装步骤
              </h3>
              <div className="space-y-3">
                {steps.map((step, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <span className="text-lg">{step.icon}</span>
                    <span className="text-sm flex-1">{step.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold">视觉预览</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <div className="relative aspect-square rounded-lg border overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
                    <Image
                      src="/icon-512.png"
                      alt="应用图标"
                      width={512}
                      height={512}
                      className="object-contain p-8"
                    />
                  </div>
                  <p className="text-xs text-center text-muted-foreground">应用图标</p>
                </div>
                <div className="space-y-2">
                  <div className="relative aspect-square rounded-lg border overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="text-center p-4">
                      <div className="mb-2">🚀</div>
                      <p className="text-xs">快速启动</p>
                      <p className="text-xs text-muted-foreground mt-1">从桌面直接打开</p>
                    </div>
                  </div>
                  <p className="text-xs text-center text-muted-foreground">桌面快捷方式</p>
                </div>
              </div>
            </div>

            {browser === 'other' && (
              <Alert variant="default">
                <AlertDescription>
                  <p className="font-medium mb-2">浏览器兼容性提示</p>
                  <p className="text-sm">为获得最佳 PWA 体验，推荐使用以下浏览器：</p>
                  <ul className="list-disc list-inside text-sm mt-2 space-y-1">
                    <li>Chrome 或 Chromium 内核浏览器</li>
                    <li>Microsoft Edge</li>
                    <li>Safari（iOS/macOS）</li>
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          <TabsContent value="features" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{feature.icon}</span>
                    <div>
                      <p className="font-medium text-sm">{feature.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <span className="text-lg">🎯</span>
                快捷操作
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                安装后，长按应用图标可快速访问：
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <ChevronRight className="h-3 w-3" />
                  <span>今日打卡 - 快速记录心情</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ChevronRight className="h-3 w-3" />
                  <span>写日记 - 记录美好时光</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <ChevronRight className="h-3 w-3" />
                  <span>上传照片 - 分享精彩瞬间</span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange?.(false)}>
            稍后再说
          </Button>
          {!installed && (
            <Button
              className="btn-gradient"
              onClick={() => {
                if ('BeforeInstallPromptEvent' in window) {
                  const deferredPrompt = (window as WindowWithDeferredPrompt).deferredPrompt
                  if (deferredPrompt) {
                    void deferredPrompt.prompt()
                    return
                  }
                }
                alert('请按照上述步骤手动安装应用')
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              立即安装
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

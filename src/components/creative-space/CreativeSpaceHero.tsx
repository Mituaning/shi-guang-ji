import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Sparkles, Music2, Palette, ArrowRight } from 'lucide-react'

interface CreativeSpaceHeroProps {
  totalProjects: number
  activeProjects: number
  onQuickStart: () => void
}

export function CreativeSpaceHero({ totalProjects, activeProjects, onQuickStart }: CreativeSpaceHeroProps) {
  return (
    <Card className="glass-surface gradient-outline overflow-hidden">
      <CardContent className="grid gap-6 p-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            <Sparkles className="mr-2 h-4 w-4" />
            创意空间 · 多模态实验室
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              捕捉灵感、快速创作，打造你的专属作品宇宙
            </h1>
            <p className="text-sm text-muted-foreground md:text-base">
              从音乐编曲到视觉设计，一处接入所有创作工作台。启动灵感冲刺、调用素材库、邀请协作伙伴，一站式完成创意到成品的闭环。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={onQuickStart} size="lg" className="btn-gradient gap-2">
              <Sparkles className="h-4 w-4" />
              即刻开始灵感草稿
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link href="/creative-space/music">
                <Music2 className="h-4 w-4" />
                音乐工作台
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link href="/creative-space/visual">
                <Palette className="h-4 w-4" />
                美术画板
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 rounded-xl border border-border/60 bg-background/60 p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm text-muted-foreground">活跃创作</p>
              <p className="mt-2 text-3xl font-bold text-gradient-primary">{activeProjects}</p>
              <p className="text-xs text-muted-foreground">进行中的音乐 / 美术项目</p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm text-muted-foreground">作品总数</p>
              <p className="mt-2 text-3xl font-bold text-gradient-primary">{totalProjects}</p>
              <p className="text-xs text-muted-foreground">跨媒介项目累计</p>
            </div>
          </div>

          <Separator className="border-border/70" />

          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
              自定义工作流程、保存快照，支持离线与 Electron 桌面端同步
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-blue-400" />
              模板灵感墙每日更新，覆盖配乐、插画、写作等创意类型
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
              支持协同创作与版本回溯，保障创意更安心地落地
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

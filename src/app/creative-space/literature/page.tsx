'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sparkles, PenTool } from 'lucide-react'

export default function LiteratureCreativeWorkspace() {
  return (
    <div className="space-y-10 text-white">
      <section className="rounded-2xl border border-rose-300/40 bg-gradient-to-r from-rose-900 via-rose-800 to-rose-900 p-8 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
              <PenTool className="h-4 w-4" />
              Creative Space · Story Lab
            </span>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              文字创作实验室即将上线
            </h1>
            <p className="max-w-2xl text-sm text-rose-100">
              我们正在打磨章节大纲、故事节奏与角色设定的全流程写作体验。届时你可以将打卡心情、灵感速记与音乐、美术项目联动，构建多维叙事作品。
            </p>
          </div>
          <Button asChild size="lg" className="gap-2 bg-white/10 text-white hover:bg-white/20">
            <Link href="/creative-space">
              <Sparkles className="h-4 w-4" />
              返回创意空间主页
            </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader>
            <CardTitle>功能规划</CardTitle>
            <CardDescription className="text-white/70">正在构建的核心能力概览。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-white/80">
            <p>· 章节分镜与故事圆环模版，协助梳理叙事结构。</p>
            <p>· 角色档案与世界观设定库，可与日记、媒体素材互通。</p>
            <p>· AI 语气调节与情绪曲线建议，保持故事节奏与情感张力。</p>
          </CardContent>
        </Card>
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader>
            <CardTitle>体验预约</CardTitle>
            <CardDescription className="text-white/70">订阅更新，第一时间获得试用资格。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-white/80">
            <p>留下邮箱或加入社区，即将开放内测邀请。我们也在寻找创作者共创灵感任务包。</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="bg-white/15 text-white">场景写作</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">对话润色</Badge>
              <Badge variant="secondary" className="bg-white/15 text-white">灵感卡片</Badge>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

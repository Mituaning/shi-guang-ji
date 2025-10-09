'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import { CREATIVE_STAGE_LABEL } from '@/types/creative'
import {
  ArrowLeft,
  Brush,
  Camera,
  Palette,
  PenTool,
  Scan,
  Shapes,
  Sparkles,
  SquareStack,
  Wand2,
} from 'lucide-react'

const LAYER_PRESETS = [
  {
    id: 'base',
    label: '底稿',
    description: '草图与构图，建议使用低不透明度的铅笔笔刷。',
  },
  {
    id: 'color',
    label: '上色',
    description: '平涂与渐变层，可搭配锁定透明像素与混合模式。',
  },
  {
    id: 'light',
    label: '光影',
    description: '光影与高光细节，适合使用叠加或柔光模式。',
  },
  {
    id: 'fx',
    label: '特效',
    description: '粒子、光束等效果，可配合生成式素材叠加。',
  },
]

export default function VisualProjectWorkspace() {
  const params = useParams<{ projectId: string }>()
  const router = useRouter()
  const { projects } = useCreativeSpaceStore()

  const project = useMemo(
    () => projects.find(item => item.id === params.projectId),
    [projects, params.projectId]
  )

  if (!project) {
    return (
      <div className="flex h-full flex-col items-center justify-center space-y-4 py-20 text-center text-white">
        <Sparkles className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-2xl font-semibold">未找到对应的美术项目</h1>
          <p className="mt-2 text-sm text-white/70">请返回创意空间或新建画布后再试一次。</p>
        </div>
        <Button onClick={() => router.push('/creative-space/visual')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          返回美术工作台
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Button asChild variant="ghost" size="sm" className="gap-2 px-0 text-white/70">
            <Link href="/creative-space/visual">
              <ArrowLeft className="h-4 w-4" />
              返回列表
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
            {project.moodTag && <Badge variant="secondary">{project.moodTag}</Badge>}
          </div>
          <p className="text-sm text-white/70">
            当前阶段：{CREATIVE_STAGE_LABEL[project.stage]} · 最近更新：
            {new Date(project.updatedAt).toLocaleString('zh-CN')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" className="gap-2 bg-purple-500/80 text-white hover:bg-purple-500">
            <Wand2 className="h-4 w-4" />
            AI 提示
          </Button>
          <Button variant="outline" className="gap-2 border-white/40 text-white hover:bg-white/10">
            <Camera className="h-4 w-4" />
            导出预览
          </Button>
        </div>
      </div>

      <Card className="border-white/10 bg-white/5 text-white">
        <CardHeader>
          <CardTitle>画布工作区</CardTitle>
          <CardDescription className="text-white/70">
            多图层画布、调色与素材面板将在未来迭代中接入。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-dashed border-white/20 bg-black/30 p-6 text-sm text-white/70">
            当前版本以规划视图形式呈现。后续将整合 Fabric.js / Canvas API，实现笔刷绘制、图层管理和生成式素材拖放。
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {LAYER_PRESETS.map(layer => (
              <div key={layer.id} className="rounded-lg border border-white/10 bg-black/30 p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <SquareStack className="h-5 w-5 text-purple-300" />
                  <span className="font-medium">{layer.label}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-white/70">{layer.description}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/60">
                  <Badge variant="outline" className="border-white/40">不透明度 80%</Badge>
                  <Badge variant="outline" className="border-white/40">混合模式</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="palette" className="space-y-6">
        <TabsList className="flex w-full flex-wrap justify-start gap-2 bg-white/5 p-1">
          <TabsTrigger value="palette" className="gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <Palette className="h-4 w-4" />
            配色方案
          </TabsTrigger>
          <TabsTrigger value="brushes" className="gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <Brush className="h-4 w-4" />
            笔刷与材质
          </TabsTrigger>
          <TabsTrigger value="references" className="gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <PenTool className="h-4 w-4" />
            灵感参考
          </TabsTrigger>
          <TabsTrigger value="scan" className="gap-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">
            <Scan className="h-4 w-4" />
            版本快照
          </TabsTrigger>
        </TabsList>
        <TabsContent value="palette">
          <Card>
            <CardHeader>
              <CardTitle>配色方案</CardTitle>
              <CardDescription>生成互补、类比与三分色方案，自动同步到画布。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 支持导入图片提取主题色，生成 5-7 色的调色板。</p>
              <p>· 调整场景光源后，系统会建议对应的阴影与高光色。</p>
              <p>· 与音乐项目联动，可依据节奏给出动感配色建议。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="brushes">
          <Card>
            <CardHeader>
              <CardTitle>笔刷与材质库</CardTitle>
              <CardDescription>管理笔刷预设、压力曲线与材质贴图。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 支持导入 Photoshop / Procreate 笔刷，自动适配参数。</p>
              <p>· 材质贴图可一键应用至选中图层，支持自定义缩放。</p>
              <p>· 收藏夹与标签帮助快速定位常用笔刷。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="references">
          <Card>
            <CardHeader>
              <CardTitle>灵感参考墙</CardTitle>
              <CardDescription>集中管理参考图、AI 提示与外部链接。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 导入参考图后可生成结构网格与透视线，便于临摹。</p>
              <p>· AI 描述助手根据关键词输出构图建议与材质提示。</p>
              <p>· 支持多窗口预览，与画布同步缩放。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="scan">
          <Card>
            <CardHeader>
              <CardTitle>版本快照与对比</CardTitle>
              <CardDescription>保存不同阶段的画面版本，便于回顾与分享。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 生成前后对比图，支持滑块查看细节变化。</p>
              <p>· 快照可附加文字说明与配色方案，利于团队协作。</p>
              <p>· 与媒体库同步，后续可以在 `/media` 中统一管理。</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Separator className="border-white/10" />

      <Card className="border-white/10 bg-white/5 text-white">
        <CardHeader>
          <CardTitle>创作备忘</CardTitle>
          <CardDescription className="text-white/70">后续行动、待采集素材与跨模态联动建议。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <Shapes className="h-4 w-4 text-purple-300" />
            <p className="mt-2 text-sm font-medium">补充前景霓虹招牌细节</p>
            <p className="mt-1 text-xs text-white/70">参考灵感墙中的香港街景照片，控制对比度层次。</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <Sparkles className="h-4 w-4 text-purple-300" />
            <p className="mt-2 text-sm font-medium">尝试 AI 灯光建议</p>
            <p className="mt-1 text-xs text-white/70">使用 Creative Space AI 生成光影变化方案，增加氛围感。</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <PenTool className="h-4 w-4 text-purple-300" />
            <p className="mt-2 text-sm font-medium">与音乐项目对齐节奏</p>
            <p className="mt-1 text-xs text-white/70">检查动画分镜关键帧，确保与《Night Drive 2077》节奏对应。</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

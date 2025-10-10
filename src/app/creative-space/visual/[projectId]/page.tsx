'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import {
  ArrowLeft,
  Brush,
  Camera,
  Lightbulb,
  Palette,
  PenTool,
  Scan,
  Shapes,
  Sparkles,
  SquareStack,
  Wand2,
} from 'lucide-react'

import { GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import { CREATIVE_STAGE_LABEL } from '@/types/creative'

const LAYER_PRESETS = [
  {
    id: 'base',
    label: '基础结构',
    description: '草图与构图，使用低透明度色块与透视辅助线确定画面骨架。',
  },
  {
    id: 'color',
    label: '分层调色',
    description: '高低光分离，配合统一色调的噪点材质，快速建立氛围。',
  },
  {
    id: 'light',
    label: '光效细节',
    description: '添加体积光、发光材质与高光描边，控制视觉焦点。',
  },
  {
    id: 'fx',
    label: '特效润色',
    description: '粒子、辉光与后期拼贴，让画面在导出前保有动感。',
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
      <GlassSection glassStrength="soft">
        <div className="flex flex-col items-center gap-4 py-16 text-center text-white">
          <Sparkles className="h-10 w-10 text-primary" />
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold">未找到对应的视觉项目</h1>
            <p className="text-sm text-white/70">
              请返回视觉创作实验室列表，或新建一个灵感项目后再试。
            </p>
          </div>
          <Button onClick={() => router.push('/creative-space/visual')} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            返回视觉列表
          </Button>
        </div>
      </GlassSection>
    )
  }

  const stageLabel = CREATIVE_STAGE_LABEL[project.stage]
  const lastUpdated = formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true, locale: zhCN })

  return (
    <div className="flex flex-col gap-10">
      <GlassSection
        title={project.title}
        description={`当前阶段：${stageLabel} · 最近更新 ${lastUpdated}`}
        glassStrength="soft"
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="gap-2 bg-purple-500/80 text-white hover:bg-purple-500">
              <Wand2 className="h-4 w-4" />
              AI 提示
            </Button>
            <Button variant="outline" className="gap-2 border-white/40 text-white hover:bg-white/10">
              <Camera className="h-4 w-4" />
              导出预览
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="ghost" size="sm" className="gap-2 px-0 text-white/70">
            <Link href="/creative-space/visual">
              <ArrowLeft className="h-4 w-4" />
              返回列表
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {project.moodTag && <Badge variant="secondary">{project.moodTag}</Badge>}
            <Badge variant="outline" className="text-xs text-white">
              {stageLabel}
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="glass-surface">
            <CardHeader>
              <CardTitle>项目概览</CardTitle>
              <CardDescription>整理灵感、阶段目标与交付文件。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <Lightbulb className="h-4 w-4" />
                <span>收集 moodboard、摄影参考与材质库，保持灵感持续输入。</span>
              </div>
              <div className="flex items-center gap-3">
                <Brush className="h-4 w-4" />
                <span>同步草图与调色阶段的画笔参数，防止风格漂移。</span>
              </div>
              <div className="flex items-center gap-3">
                <Shapes className="h-4 w-4" />
                <span>通过分层模板快速切换构图方案并生成变体。</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-surface">
            <CardHeader>
              <CardTitle>协作记录</CardTitle>
              <CardDescription>成员、交付与版本快照。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div>
                <p>参与成员：{project.collaborators.join(' · ')}</p>
                <p className="text-xs text-white/60">最近更新时间 {lastUpdated}</p>
              </div>
              <div>
                <p>版本管理：每次保存自动生成快照，可回滚到草图或调色阶段。</p>
              </div>
              <div>
                <p>跨端同步：媒资库与 /media 页面实时同步素材。</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </GlassSection>

      <GlassSection
        title="画布分层策略"
        description="按照基础、调色、光效与特效四个轨道搭建画布，让每次迭代都有据可循。"
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {LAYER_PRESETS.map(layer => (
            <Card key={layer.id} className="glass-surface border border-white/10">
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle className="text-base">{layer.label}</CardTitle>
                  <CardDescription>{layer.description}</CardDescription>
                </div>
                <div className="rounded-full bg-white/10 p-2 text-white">
                  <SquareStack className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2 text-xs text-white/70">
                <Badge variant="outline" className="border-white/30">透明度 70%</Badge>
                <Badge variant="outline" className="border-white/30">混合模式</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </GlassSection>

      <GlassSection
        title="工具与素材建议"
        description="根据创作阶段推荐调色方案、画笔套装、灵感素材与版本对比流程。"
      >
        <Tabs defaultValue="palette" className="space-y-6">
          <TabsList className="flex w-full flex-wrap justify-start gap-2 border border-white/10 bg-white/5 p-1">
            <TabsTrigger value="palette" className="gap-2 data-[state=active]:bg-primary/80 data-[state=active]:text-white">
              <Palette className="h-4 w-4" />
              调色方案
            </TabsTrigger>
            <TabsTrigger value="brushes" className="gap-2 data-[state=active]:bg-primary/80 data-[state=active]:text-white">
              <Brush className="h-4 w-4" />
              画笔与材质
            </TabsTrigger>
            <TabsTrigger value="references" className="gap-2 data-[state=active]:bg-primary/80 data-[state=active]:text-white">
              <PenTool className="h-4 w-4" />
              灵感参考
            </TabsTrigger>
            <TabsTrigger value="scan" className="gap-2 data-[state=active]:bg-primary/80 data-[state=active]:text-white">
              <Scan className="h-4 w-4" />
              版本快照
            </TabsTrigger>
          </TabsList>

          <TabsContent value="palette">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle>调色方案</CardTitle>
                <CardDescription>生成主色、中性色与强调色，并自动关联情绪线。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· 支持导入参考图获取五到七个主色，并生成色彩关系图。</p>
                <p>· 根据场景自动匹配光源与阴影色，生成 LUT 预设。</p>
                <p>· 与音乐项目互通，按照节奏线给出色调变化建议。</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="brushes">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle>画笔与材质库</CardTitle>
                <CardDescription>统一管理画笔、纹理与噪点贴图。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· 导入 Photoshop / Procreate 画笔，自动同步参数与分类。</p>
                <p>· 噪点材质可一键应用到调色层并生成蒙版。</p>
                <p>· 收藏夹与标签帮助快速定位常用笔刷与材质。</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="references">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle>灵感参考墙</CardTitle>
                <CardDescription>整理摄影、草图与生成式灵感，保持视觉一致性。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· 导入参考后自动生成结构与色彩分析。</p>
                <p>· AI 文案提示根据关键词给出构图建议与替代素材。</p>
                <p>· 多窗口预览配合场景分类，便于对照迭代。</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="scan">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle>版本快照与对比</CardTitle>
                <CardDescription>保留关键阶段的画面并支持并排对比。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· 自动生成草图、调色、光效三个快照版本。</p>
                <p>· 支持标注点评并与团队共享评审链接。</p>
                <p>· 与媒资库同步导出，确保审阅与交付一致。</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </GlassSection>
    </div>
  )
}

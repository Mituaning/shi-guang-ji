'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import {
  Palette,
  Brush,
  Layers,
  Sparkles,
  Shapes,
  PanelTop,
  Camera,
  Lightbulb,
} from 'lucide-react'

import { CreativeProjectList } from '@/components/creative-space/CreativeProjectList'
import { CreativeResourceSpotlight } from '@/components/creative-space/CreativeResourceSpotlight'
import { CreativeTemplateGallery } from '@/components/creative-space/CreativeTemplateGallery'
import { GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import { CREATIVE_STAGE_LABEL, CreativeStage } from '@/types/creative'

const CANVAS_WORKFLOWS: Array<{
  id: string
  title: string
  description: string
  highlights: string[]
  icon: LucideIcon
}> = [
  {
    id: 'sketch',
    title: '草图与构图',
    description: '利用参考板、结构网格与手势线，快速搭建画面信息层级与构图节奏。',
    highlights: ['结构网格', '参考板', '构图推演'],
    icon: PanelTop,
  },
  {
    id: 'color',
    title: '调色与氛围',
    description: '调试调色板、光影分层与材质噪点，让作品在不同环境下保持稳定的视觉语言。',
    highlights: ['调色板', '光影控制', '材质库'],
    icon: Palette,
  },
  {
    id: 'finalize',
    title: '收尾与导出',
    description: '配置光效与时序，生成 timelapse，导出多规格版本用于媒资管理与评审。',
    highlights: ['高光收束', '时序导出', '媒资同步'],
    icon: Sparkles,
  },
]

export default function VisualCreativeWorkspace() {
  const {
    projects,
    templates,
    resources,
    createProject,
    updateProjectStage,
    duplicateFromTemplate,
    toggleProjectStar,
  } = useCreativeSpaceStore()
  const { toast } = useToast()

  const visualProjects = useMemo(
    () => projects.filter(project => project.discipline === 'visual'),
    [projects]
  )

  const visualTemplates = useMemo(
    () => templates.filter(template => template.discipline === 'visual'),
    [templates]
  )

  const visualResources = useMemo(
    () => resources.filter(resource => resource.discipline === 'visual' || resource.discipline === 'multi'),
    [resources]
  )

  const activeCount = visualProjects.filter(project => project.progress < 100).length
  const averageProgress = visualProjects.length
    ? Math.round(
        visualProjects.reduce((acc, project) => acc + project.progress, 0) / visualProjects.length
      )
    : 0

  const handleCreateVisualProject = () => {
    const project = createProject({
      title: '霓虹场景概念集',
      discipline: 'visual',
      moodTag: '霓虹',
    })

    toast({
      title: '视觉项目已创建',
      description: `《${project.title}》已加入画布实验列表，可立即配置 Mood 与调色板。`,
    })
  }

  const handleStageChange = (projectId: string, stage: CreativeStage) => {
    updateProjectStage(projectId, stage)
    toast({
      title: '阶段已更新',
      description: `当前项目推进到「${CREATIVE_STAGE_LABEL[stage]}」。`,
    })
  }

  const handleUseTemplate = (templateId: string) => {
    const project = duplicateFromTemplate(templateId)
    if (!project) return

    toast({
      title: '模板已应用',
      description: `《${project.title}》已复制到视觉项目，记得设置灵感标签。`,
    })
  }

  return (
    <div className="flex flex-col gap-10">
      <GlassSection
        title="视觉创作实验室"
        description="构建草图、调色与光效的多模态工作台，结合 AI 灵感、HDR 媒资与协作分发，让每一次画面迭代都清晰可追。"
        glassStrength="soft"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCreateVisualProject} size="lg" className="btn-gradient gap-2">
              <Sparkles className="h-4 w-4" />
              新建视觉项目
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/creative-space">
                返回创意空间
              </Link>
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['结构排布', '调色板', '光影编排', '媒资同步'].map(item => (
            <Badge key={item} variant="outline" className="bg-white/10 text-white">
              {item}
            </Badge>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">在研项目</CardTitle>
                <CardDescription>包含草图与调色的当前项目</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <Layers className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {visualProjects.length}
              <span className="ml-2 text-sm font-normal text-white/70">个</span>
            </CardContent>
          </Card>

          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">平均进度</CardTitle>
                <CardDescription>按项目阶段实时统计</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <Lightbulb className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {averageProgress}
              <span className="ml-2 text-sm font-normal text-white/70">%</span>
            </CardContent>
          </Card>

          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">活跃项目</CardTitle>
                <CardDescription>距离完成仅差最后润色</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <Shapes className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {activeCount}
              <span className="ml-2 text-sm font-normal text-white/70">个</span>
            </CardContent>
          </Card>

          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">可用模板</CardTitle>
                <CardDescription>沉淀的调色与构图预设</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <Brush className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {visualTemplates.length}
              <span className="ml-2 text-sm font-normal text-white/70">套</span>
            </CardContent>
          </Card>
        </div>
      </GlassSection>

      <GlassSection
        title="画布工作流"
        description="按照草图、调色、收尾三个阶段拆解视觉创作步骤，结合素材与提示词，保持灵感与交付并行推进。"
      >
        <Tabs defaultValue={CANVAS_WORKFLOWS[0]?.id} className="space-y-4">
          <TabsList className="w-full flex-wrap justify-start gap-2 border border-white/10 bg-white/5 p-1">
            {CANVAS_WORKFLOWS.map(flow => {
              const Icon = flow.icon
              return (
                <TabsTrigger
                  key={flow.id}
                  value={flow.id}
                  className="flex-1 gap-2 rounded-full text-sm text-white data-[state=active]:bg-primary/80 data-[state=active]:text-white sm:flex-none"
                >
                  <Icon className="h-4 w-4" />
                  {flow.title}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {CANVAS_WORKFLOWS.map(flow => (
            <TabsContent
              key={flow.id}
              value={flow.id}
              className="glass-surface border border-white/10 p-6 text-white"
            >
              <div className="grid gap-6 md:grid-cols-[3fr,2fr]">
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold">{flow.title}</h3>
                  <p className="text-sm text-white/70">{flow.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {flow.highlights.map(item => (
                      <Badge key={item} variant="secondary" className="bg-white/15 text-white">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Card className="glass-surface">
                  <CardHeader>
                    <CardTitle className="text-base">工具建议</CardTitle>
                    <CardDescription>根据流程自动推荐调色板、素材库与导出设置。</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <Brush className="h-4 w-4" />
                      <span>与 Procreate / PS 画笔参数同步</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Camera className="h-4 w-4" />
                      <span>输出 HDR / LUT 预设与媒资库</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Shapes className="h-4 w-4" />
                      <span>自动生成氛围块与材质贴图</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </GlassSection>

      <GlassSection
        title="视觉项目进展"
        description="随时调整项目阶段、收藏灵感片段，并在工作流之间快速切换。"
      >
        <CreativeProjectList
          title="正在推进的视觉项目"
          projects={visualProjects}
          activeDiscipline="visual"
          onChangeStage={handleStageChange}
          onToggleStar={toggleProjectStar}
          projectLinkBuilder={project => `/creative-space/visual/${project.id}`}
        />
      </GlassSection>

      <GlassSection
        title="模板与灵感库"
        description="沉淀常用的调色、构图模板与灵感合集，随时复制开局。"
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/creative-space#templates">查看全部模板</Link>
          </Button>
        }
      >
        <CreativeTemplateGallery templates={visualTemplates} onUseTemplate={handleUseTemplate} />
      </GlassSection>

      <GlassSection
        title="视觉学习与资源"
        description="精选色彩理论、材质制作与跨学科学习内容，保持灵感持续输入。"
      >
        <CreativeResourceSpotlight resources={visualResources.slice(0, 6)} />
      </GlassSection>
    </div>
  )
}

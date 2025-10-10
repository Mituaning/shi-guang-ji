'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { AudioLines, BookOpen, Feather, Lightbulb, PenTool, Sparkles } from 'lucide-react'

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

const STORY_CADENCE: Array<{
  id: string
  title: string
  description: string
  highlights: string[]
  icon: LucideIcon
}> = [
  {
    id: 'outline',
    title: '剧情大纲',
    description: '使用故事圆环拆解八个关键节点，快速梳理冲突与反转。',
    highlights: ['故事圆环', '章节节奏', '冲突升级'],
    icon: BookOpen,
  },
  {
    id: 'character',
    title: '角色塑造',
    description: '建立人物弧线与动机库，关联台词语料与情绪训练。',
    highlights: ['人物弧线', '关系图谱', '语料库'],
    icon: PenTool,
  },
  {
    id: 'tone',
    title: '语气风格',
    description: '维护语气板与关键词池，让章节语气统一且富有节奏。',
    highlights: ['语气板', '关键词池', '节奏标记'],
    icon: Feather,
  },
  {
    id: 'delivery',
    title: '成品播读',
    description: '将文本推送到音频播讲，验证听感与节奏，并生成可共享的脚本。',
    highlights: ['播讲校对', '节奏分析', '脚本导出'],
    icon: AudioLines,
  },
]

export default function LiteratureCreativeWorkspace() {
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

  const literatureProjects = useMemo(
    () => projects.filter(project => project.discipline === 'literature'),
    [projects]
  )

  const literatureTemplates = useMemo(
    () => templates.filter(template => template.discipline === 'literature'),
    [templates]
  )

  const literatureResources = useMemo(
    () => resources.filter(resource => resource.discipline === 'literature' || resource.discipline === 'multi'),
    [resources]
  )

  const activeCount = literatureProjects.filter(project => project.progress < 100).length
  const averageProgress = literatureProjects.length
    ? Math.round(
        literatureProjects.reduce((acc, project) => acc + project.progress, 0) / literatureProjects.length
      )
    : 0

  const handleCreateStorySprint = () => {
    const project = createProject({
      title: '长篇故事冲刺',
      discipline: 'literature',
      moodTag: '叙事',
    })

    toast({
      title: '写作冲刺已就绪',
      description: `《${project.title}》已创建，立即补充剧情节点与角色设定。`,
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
      description: `《${project.title}》已加入写作列表，可继续扩展章节。`,
    })
  }

  return (
    <div className="flex flex-col gap-10">
      <GlassSection
        title="文字创作实验室"
        description="将剧情设计、角色塑造与语气调度整合在一个透明工作台里，串联音频播讲与跨媒介发布。"
        glassStrength="soft"
        actions={
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCreateStorySprint} size="lg" className="btn-gradient gap-2">
              <Sparkles className="h-4 w-4" />
              新建写作冲刺
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/creative-space">返回创意空间</Link>
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {['剧情结构', '角色语料', '语气节奏', '播讲校对'].map(item => (
            <Badge key={item} variant="outline" className="bg-white/10 text-white">
              {item}
            </Badge>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">在研故事</CardTitle>
                <CardDescription>包含剧情与角色的写作项目</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <BookOpen className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {literatureProjects.length}
              <span className="ml-2 text-sm font-normal text-white/70">个</span>
            </CardContent>
          </Card>

          <Card className="glass-surface">
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">平均进度</CardTitle>
                <CardDescription>基于项目阶段实时统计</CardDescription>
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
                <CardTitle className="text-base">活跃冲刺</CardTitle>
                <CardDescription>仍在推进的章节或短篇</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <Sparkles className="h-5 w-5" />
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
                <CardTitle className="text-base">剧本模板</CardTitle>
                <CardDescription>常用剧情框架与章节结构</CardDescription>
              </div>
              <div className="rounded-full bg-white/10 p-2 text-white">
                <PenTool className="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent className="text-3xl font-semibold text-white">
              {literatureTemplates.length}
              <span className="ml-2 text-sm font-normal text-white/70">套</span>
            </CardContent>
          </Card>
        </div>
      </GlassSection>

      <GlassSection
        title="写作节奏板"
        description="按照大纲、角色、语气与播讲四个轨道规划写作节奏，确保主题与情绪一致。"
      >
        <Tabs defaultValue={STORY_CADENCE[0]?.id} className="space-y-4">
          <TabsList className="w-full flex-wrap justify-start gap-2 border border-white/10 bg-white/5 p-1">
            {STORY_CADENCE.map(step => {
              const Icon = step.icon
              return (
                <TabsTrigger
                  key={step.id}
                  value={step.id}
                  className="flex-1 gap-2 rounded-full text-sm text-white data-[state=active]:bg-primary/80 data-[state=active]:text-white sm:flex-none"
                >
                  <Icon className="h-4 w-4" />
                  {step.title}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {STORY_CADENCE.map(step => (
            <TabsContent
              key={step.id}
              value={step.id}
              className="glass-surface border border-white/10 p-6 text-white"
            >
              <div className="grid gap-6 md:grid-cols-[3fr,2fr]">
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="text-sm text-white/70">{step.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {step.highlights.map(item => (
                      <Badge key={item} variant="secondary" className="bg-white/15 text-white">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Card className="glass-surface">
                  <CardHeader>
                    <CardTitle className="text-base">工具建议</CardTitle>
                    <CardDescription>关联章节模板、语料库与播讲脚本。</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <Lightbulb className="h-4 w-4" />
                      <span>自动生成提纲卡片与冲突提示。</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <PenTool className="h-4 w-4" />
                      <span>角色台词与语气库可一键引用至章节。</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <AudioLines className="h-4 w-4" />
                      <span>推送至播讲工坊检查节奏与情绪。</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </GlassSection>

      <GlassSection
        title="写作项目进展"
        description="追踪章节完成度、语气一致性与角色互动，随时调整写作节奏。"
      >
        <CreativeProjectList
          title="正在推进的写作项目"
          projects={literatureProjects}
          activeDiscipline="literature"
          onChangeStage={handleStageChange}
          onToggleStar={toggleProjectStar}
          projectLinkBuilder={project => `/creative-space/literature/${project.id}`}
        />
      </GlassSection>

      <GlassSection
        title="模板与灵感清单"
        description="沉淀常用故事框架、文本练习与跨媒介灵感，随时复制开场白。"
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/creative-space#templates">查看全部模板</Link>
          </Button>
        }
      >
        <CreativeTemplateGallery templates={literatureTemplates} onUseTemplate={handleUseTemplate} />
      </GlassSection>

      <GlassSection
        title="灵感与学习资源"
        description="精选叙事手法、角色塑造与跨媒介创作实践，保持写作能量。"
      >
        <CreativeResourceSpotlight resources={literatureResources.slice(0, 6)} />
      </GlassSection>
    </div>
  )
}

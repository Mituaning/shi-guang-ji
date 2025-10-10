'use client'

import { useMemo } from 'react'
import Link from 'next/link'

import '@/styles/auth.css'

import { CreativeTemplateGallery } from '@/components/creative-space/CreativeTemplateGallery'
import { CreativeResourceSpotlight } from '@/components/creative-space/CreativeResourceSpotlight'
import { CreativeProjectList } from '@/components/creative-space/CreativeProjectList'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import { CREATIVE_STAGE_LABEL, CreativeStage } from '@/types/creative'
import {
  AudioLines,
  Drum,
  Music2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    id: 'arrangement',
    title: '编曲与结构',
    description: '使用多轨时间线和片段标记构建歌曲结构，快速复制副歌或桥段。',
    highlights: ['多轨时间线', '场景模式', '节奏参考'],
  },
  {
    id: 'sound-design',
    title: '音色设计',
    description: '调用虚拟乐器库、采样包与 AI 伴奏，生成和声及贝斯线。',
    highlights: ['合成器与鼓机', 'AI 和声建议', '素材市场'],
  },
  {
    id: 'mix-master',
    title: '混音与导出',
    description: '串联效果器、自动增益匹配，输出多种格式并生成社交媒体预览。',
    highlights: ['效果器链', '参考轨对比', '一键母带'],
  },
]

export default function MusicCreativeWorkspace() {
  const {
    projects,
    templates,
    resources,
    createProject,
    updateProjectStage,
    duplicateFromTemplate,
  } = useCreativeSpaceStore()
  const { toast } = useToast()

  const musicProjects = useMemo(
    () => projects.filter(project => project.discipline === 'music'),
    [projects]
  )

  const featuredTemplates = useMemo(
    () => templates.filter(template => template.discipline === 'music'),
    [templates]
  )

  const learningResources = useMemo(
    () => resources.filter(resource => resource.discipline === 'music' || resource.discipline === 'multi'),
    [resources]
  )

  const handleCreateMusicProject = () => {
    const project = createProject({
      title: '午夜灵感 Session',
      discipline: 'music',
      moodTag: 'Synthwave',
    })
    toast({
      title: '已创建音乐项目',
      description: `快在工作台中安排轨道，完成《${project.title}》的初稿吧！`,
    })
  }

  const handleStageChange = (projectId: string, stage: CreativeStage) => {
    updateProjectStage(projectId, stage)
    toast({
      title: '阶段已更新',
      description: `项目流程已切换到「${CREATIVE_STAGE_LABEL[stage]}」。`,
    })
  }

  const averageProgress = musicProjects.length
    ? musicProjects.reduce((acc, project) => acc + project.progress, 0) / musicProjects.length
    : 0

  return (
    <div className="relative overflow-hidden rounded-[32px] app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
      <OrbLayer preset="hero" className="z-0" disableAnimations />

      <div className="relative z-10 flex flex-col gap-10">
        <GlassSection
          title="音乐创作工作台"
          description="多轨编曲 · AI 伴奏 · 实时协同，让灵感快速成形。"
          glassStrength="soft"
          actions={
            <div className="flex flex-wrap gap-3">
              <Button onClick={handleCreateMusicProject} size="lg" className="btn-gradient gap-2">
                <Sparkles className="h-4 w-4" />
                新建 Jam Session
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/creative-space">返回创意空间主页</Link>
              </Button>
            </div>
          }
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="text-lg">活跃音乐项目</CardTitle>
                <CardDescription>进行中的 Jam Session 与混音工程</CardDescription>
              </CardHeader>
              <CardContent className="text-3xl font-semibold text-gradient-primary">
                {musicProjects.length}
              </CardContent>
            </Card>
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="text-lg">平均进度</CardTitle>
                <CardDescription>所有音乐项目的整体完成度</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={averageProgress} />
                <p className="text-sm text-muted-foreground">目前进度 {Math.round(averageProgress)}%</p>
              </CardContent>
            </Card>
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="text-lg">工作台快捷入口</CardTitle>
                <CardDescription>快速跳转到音乐、视觉协作场景</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/creative-space/visual">关联视觉画板</Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/creative-space/literature">记录歌词灵感</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </GlassSection>

        <GlassSection
          title="音乐创作流程"
          description="按照编曲 → 音色 → 混音的流程推进，保持输出节奏。"
        >
          <Tabs defaultValue="arrangement">
            <TabsList className="glass-surface grid w-full grid-cols-3 gap-2 border-none p-2">
              {WORKFLOW_STEPS.map(step => (
                <TabsTrigger
                  key={step.id}
                  value={step.id}
                  className="rounded-xl py-2 text-sm font-medium data-[state=active]:btn-gradient data-[state=active]:text-white"
                >
                  {step.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {WORKFLOW_STEPS.map(step => (
              <TabsContent key={step.id} value={step.id} className="grid gap-4 lg:grid-cols-[2fr,1fr]">
                <Card className="glass-surface">
                  <CardHeader>
                    <CardTitle>{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    {step.highlights.map(item => (
                      <div key={item} className="flex items-center gap-3">
                        <SlidersHorizontal className="h-4 w-4 text-primary" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Card className="glass-surface">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Drum className="h-4 w-4 text-primary" />
                      推荐工具
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs text-muted-foreground">
                    <p>· 模板：Lo-fi Drums、Synthwave Bass、Cinematic Strings</p>
                    <p>· AI 助手：旋律扩展、自动和声生成、鼓组人性化处理</p>
                    <p>· 快捷操控：MIDI 学习、节奏网格吸附、自定义标记</p>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </GlassSection>

        <GlassSection
          title="我的音乐项目"
          description="调整项目阶段、查看进度，或快速打开相应的工作台。"
        >
          <CreativeProjectList
            title="音乐项目"
            projects={musicProjects}
            activeDiscipline="music"
            onChangeStage={handleStageChange}
          />
        </GlassSection>

        <GlassSection
          title="音乐模板精选"
          description="从和弦草图到混音模版，挑选合适的起始点。"
        >
          <CreativeTemplateGallery templates={featuredTemplates.slice(0, 6)} onUseTemplate={templateId => {
            const project = duplicateFromTemplate(templateId)
            if (!project) return
            toast({
              title: '模板已应用',
              description: `《${project.title}》已加入项目列表，并已为你标记为收藏。`,
            })
          }} />
        </GlassSection>

        <GlassSection
          title="学习资源"
          description="课程、挑战与工具包，保证技巧持续升级。"
        >
          <CreativeResourceSpotlight resources={learningResources.slice(0, 6)} />
        </GlassSection>

        <GlassSection
          title="未来计划"
          description="抢先了解音乐工作台即将上线的能力。"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Music2 className="h-5 w-5 text-primary" />
                  AI 编曲助手
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>· 根据旋律自动生成伴奏轨与鼓组 Pattern。</p>
                <p>· 支持上传 humming 片段，快速转化为 MIDI。</p>
                <p>· 提供混音建议并自动匹配参考轨响度。</p>
              </CardContent>
            </Card>
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AudioLines className="h-5 w-5 text-primary" />
                  与视觉协同
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>· 与视觉工作台共享时间线，生成同步故事板。</p>
                <p>· 将音乐情绪映射为色彩方案，打造完整氛围。</p>
                <p>· 一键输出多媒体作品预览，快速分享灵感。</p>
              </CardContent>
            </Card>
          </div>
        </GlassSection>
      </div>
    </div>
  )
}

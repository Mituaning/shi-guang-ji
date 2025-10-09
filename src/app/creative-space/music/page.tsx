'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import {
  CREATIVE_STAGE_LABEL,
  CREATIVE_DIFFICULTY_LABEL,
  CreativeStage,
} from '@/types/creative'
import {
  Music2,
  Wand2,
  SlidersHorizontal,
  Drum,
  AudioLines,
  Sparkles,
  Rocket,
  Star,
} from 'lucide-react'

const WORKFLOW_STEPS = [
  {
    id: 'arrangement',
    title: '编曲与结构',
    description: '使用多轨时间线和片段标记构建歌曲结构，快速复制副歌或桥段。',
    focus: ['多轨时间线', '场景模式', '节奏参考'],
  },
  {
    id: 'sound-design',
    title: '音色设计',
    description: '调用虚拟乐器库、采样包与 AI 伴奏，生成和声及贝斯线。',
    focus: ['合成器与鼓机', 'AI 和声建议', '素材市场'],
  },
  {
    id: 'mix-master',
    title: '混音与导出',
    description: '串联效果器、自动增益匹配，输出多种格式并生成社交媒体预览。',
    focus: ['效果器链', '参考轨对比', '一键母带'],
  },
]

export default function MusicCreativeWorkspace() {
  const { projects, templates, resources, createProject, updateProjectStage } = useCreativeSpaceStore()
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
    <div className="space-y-10 text-white">
      <section className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 p-8 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
                <Music2 className="h-4 w-4" />
                Creative Space · Music Lab
              </span>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                多轨编曲、AI 伴奏与实时协同的音乐创作中心
              </h1>
              <p className="max-w-2xl text-sm text-white/70">
                连接合成器、采样包与混音工具，在一处捕捉旋律火花。支持时间线标记、自动保存版本快照，并与视觉创作保持灵感同步。
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <Button
                onClick={handleCreateMusicProject}
                size="lg"
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Sparkles className="h-4 w-4" />
                新建 Jam Session
              </Button>
              <Button asChild variant="outline" size="sm" className="border-white/40 text-white hover:bg-white/10">
                <Link href="/creative-space">返回创意空间主页</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">活跃音乐项目</CardTitle>
                <CardDescription className="text-white/70">
                  当前共有 {musicProjects.length} 个作品在创作。
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Progress value={Math.round(averageProgress)} />
                <p className="mt-3 text-xs text-white/70">平均进度 {Math.round(averageProgress)}%</p>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">实时协作</CardTitle>
                <CardDescription className="text-white/70">
                  支持邀请好友一起编辑项目，提供音视频通话。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-white/70">
                <p>· 多人标记关键帧与自动保存版本快照。</p>
                <p>· 内置素材市场，可一键同步到协作成员。</p>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">硬件支持</CardTitle>
                <CardDescription className="text-white/70">
                  自适应 MIDI 控制器，延迟低于 8ms。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-white/70">
                <p>· 快速切换合成器预设与鼓机场景。</p>
                <p>· 支持录音笔记并生成谱例标注。</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">音乐创作流程</h2>
          <Button asChild variant="secondary" size="sm" className="bg-white/10 text-white hover:bg-white/20">
            <Link href="/creative-space?highlight=workflow">查看灵感指南</Link>
          </Button>
        </div>

        <Tabs defaultValue={WORKFLOW_STEPS[0].id} className="space-y-4">
          <TabsList className="w-full flex-wrap justify-start gap-2 bg-white/5 p-1">
            {WORKFLOW_STEPS.map(step => (
              <TabsTrigger key={step.id} value={step.id} className="flex-1 rounded-full text-sm text-white data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {step.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {WORKFLOW_STEPS.map(step => (
            <TabsContent key={step.id} value={step.id} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
              <div className="grid gap-6 md:grid-cols-[3fr,2fr]">
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                  <p className="text-sm text-white/70">{step.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {step.focus.map(item => (
                      <Badge key={item} variant="secondary" className="bg-white/15 text-white">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Card className="border-white/10 bg-background/80 text-foreground">
                  <CardHeader>
                    <CardTitle className="text-base">智能插件建议</CardTitle>
                    <CardDescription>
                      根据项目阶段，推荐自动化工具与调音插件组合。
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <SlidersHorizontal className="h-4 w-4" />
                      <span>个性化效果链模板</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Drum className="h-4 w-4" />
                      <span>鼓机节奏智能匹配</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <AudioLines className="h-4 w-4" />
                      <span>自动母带微调建议</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </section>

      <section className="grid gap-4 lg:grid-cols-[2fr,1fr]">
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader>
            <CardTitle>音乐项目列表</CardTitle>
            <CardDescription className="text-white/70">调整创作阶段，快速跳转到对应的编辑视图。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {musicProjects.map(project => (
              <div key={project.id} className="rounded-lg border border-white/10 bg-black/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="flex items-center gap-2 text-lg font-semibold">
                      {project.title}
                      {project.isStarred && <Star className="h-4 w-4 text-amber-400" />}
                    </h3>
                    <p className="text-xs text-white/60">
                      最近更新：{new Date(project.updatedAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button asChild size="sm" variant="outline" className="border-white/40 text-white hover:bg-white/10">
                      <Link href={`/creative-space/music/${project.id}`}>打开工作台</Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="text-white/80 hover:text-white">
                      <Link href="/creative-space/visual">关联视觉元素</Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-primary/80 text-primary-foreground hover:bg-primary"
                      onClick={() =>
                        handleStageChange(project.id, project.stage === 'production' ? 'polish' : 'production')
                      }
                    >
                      推进阶段
                    </Button>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <Progress value={project.progress} />
                  <p className="text-xs text-white/60">
                    当前阶段：{CREATIVE_STAGE_LABEL[project.stage]}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>推荐模板</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {featuredTemplates.map(template => (
                <div key={template.id} className="rounded-md border border-white/10 bg-black/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{template.title}</span>
                    <Badge variant="secondary" className="bg-white/15 text-white">
                      {CREATIVE_DIFFICULTY_LABEL[template.difficulty]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-white/70">{template.description}</p>
                  <Button asChild variant="ghost" size="sm" className="mt-2 gap-1 text-white/80 hover:text-white">
                    <Link href={`/creative-space?highlight=${template.id}`}>
                      <Wand2 className="h-4 w-4" />
                      快速套用
                    </Link>
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>学习资源</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-white/80">
              {learningResources.slice(0, 4).map(resource => (
                <div key={resource.id} className="rounded-md border border-white/10 bg-black/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{resource.title}</span>
                    <Badge variant="outline" className="border-white/40 text-white">
                      {resource.format === 'challenge' ? '挑战' : '教程'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-white/70">{resource.description}</p>
                  <Button asChild size="sm" variant="ghost" className="mt-2 gap-1 text-white/80 hover:text-white">
                    <Link href="/docs/creative-space">
                      <Rocket className="h-4 w-4" />
                      查看详情
                    </Link>
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}

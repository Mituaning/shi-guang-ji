'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import {
  CREATIVE_STAGE_LABEL,
  CREATIVE_DIFFICULTY_LABEL,
  CreativeStage,
} from '@/types/creative'
import { Music2, Wand2, SlidersHorizontal, Drum, AudioLines, Sparkles, Rocket, Star } from 'lucide-react'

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
    <DashboardLayout>
      <div className="space-y-8">
        <section className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-primary/20 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 text-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
                  <Music2 className="h-4 w-4" />
                  Creative Space · Music Lab
                </span>
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                  多轨编曲、AI 伴奏与实时协同的音乐创作中心
                </h1>
                <p className="max-w-2xl text-sm text-slate-200">
                  连接合成器、采样包与混音工具，在一处捕捉旋律火花。支持时间线标记、自动保存版本快照，并与视觉创作保持灵感同步。
                </p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <Button onClick={handleCreateMusicProject} size="lg" className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Sparkles className="h-4 w-4" />
                  新建 Jam Session
                </Button>
                <Button asChild variant="outline" size="sm" className="bg-white/10 text-white hover:bg-white/20">
                  <Link href="/creative-space">
                    返回创意空间主页
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card className="border-white/10 bg-white/5 text-white">
                <CardHeader>
                  <CardTitle className="text-lg">活跃音乐项目</CardTitle>
                  <CardDescription className="text-slate-200">
                    当前共有 {musicProjects.length} 个作品在创作中
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress value={Math.min(averageProgress, 100)} className="bg-white/10" />
                  <p className="mt-2 text-xs text-slate-200">平均进度 {averageProgress.toFixed(0)}%</p>
                </CardContent>
              </Card>
              <Card className="border-white/10 bg-white/5 text-white">
                <CardHeader>
                  <CardTitle className="text-lg">连接硬件设备</CardTitle>
                  <CardDescription className="text-slate-200">
                    支持 MIDI 键盘、鼓垫与音频接口自动识别
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-200">
                  <p>· 即插即用设备映射</p>
                  <p>· 智能延迟补偿</p>
                  <p>· 实时监听与 Loopback 录音</p>
                </CardContent>
              </Card>
              <Card className="border-white/10 bg-white/5 text-white">
                <CardHeader>
                  <CardTitle className="text-lg">推荐工作流</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-200">
                  <p>1. 捕捉旋律草稿并锁定 BPM</p>
                  <p>2. 使用 AI 建议补全和声</p>
                  <p>3. 采用参考轨对比完成母带</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section>
          <Tabs defaultValue="arrangement" className="space-y-6">
            <TabsList className="w-full justify-start overflow-x-auto">
              {WORKFLOW_STEPS.map(step => (
                <TabsTrigger key={step.id} value={step.id} className="gap-2">
                  {step.id === 'arrangement' && <AudioLines className="h-4 w-4" />}
                  {step.id === 'sound-design' && <Drum className="h-4 w-4" />}
                  {step.id === 'mix-master' && <SlidersHorizontal className="h-4 w-4" />}
                  {step.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {WORKFLOW_STEPS.map(step => (
              <TabsContent key={step.id} value={step.id} className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    {step.focus.map(item => (
                      <div key={item} className="flex items-center gap-2">
                        <Badge variant="outline">{item}</Badge>
                        <span>提供预设组合，并可加入自动化轨道与宏控制。</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        <section className="grid gap-4 lg:grid-cols-[2fr,1fr]">
          <Card>
            <CardHeader>
              <CardTitle>音乐项目列表</CardTitle>
              <CardDescription>调整创作阶段，快速跳转到对应的编辑视图。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {musicProjects.map(project => (
                <div key={project.id} className="rounded-lg border border-border/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        {project.title}
                        {project.isStarred && <Star className="h-4 w-4 text-amber-400" />}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        最近更新：{new Date(project.updatedAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/creative-space/music/${project.id}`}>
                          打开工作台
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <Link href="/creative-space/visual">
                          关联视觉元素
                        </Link>
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleStageChange(project.id, project.stage === 'production' ? 'polish' : 'production')}>
                        推进阶段
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    <Progress value={project.progress} />
                    <p className="text-xs text-muted-foreground">
                      当前阶段：{CREATIVE_STAGE_LABEL[project.stage]}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>推荐模板</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {featuredTemplates.map(template => (
                  <div key={template.id} className="rounded-md border border-border/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{template.title}</span>
                      <Badge variant="secondary">
                        {CREATIVE_DIFFICULTY_LABEL[template.difficulty]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground leading-5">
                      {template.description}
                    </p>
                    <Button asChild variant="ghost" size="sm" className="mt-2 gap-1">
                      <Link href={`/creative-space?highlight=${template.id}`}>
                        <Wand2 className="h-4 w-4" />
                        快速套用
                      </Link>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>学习资源</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                {learningResources.slice(0, 4).map(resource => (
                  <div key={resource.id} className="rounded-md border border-border/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{resource.title}</span>
                      <Badge variant="outline">{resource.format === 'challenge' ? '挑战' : '教程'}</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-5">
                      {resource.description}
                    </p>
                    <Button asChild size="sm" variant="ghost" className="mt-2 gap-1">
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
    </DashboardLayout>
  )
}

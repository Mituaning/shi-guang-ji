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
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import {
  CREATIVE_STAGE_LABEL,
  CREATIVE_DIFFICULTY_LABEL,
  CreativeStage,
} from '@/types/creative'
import {
  Palette,
  Brush,
  Layers,
  Sparkles,
  Shapes,
  PanelTop,
  Camera,
  Lightbulb,
  Star,
} from 'lucide-react'

const CANVAS_WORKFLOWS = [
  {
    id: 'sketch',
    title: '草图与布局',
    description: '使用对称、透视与黄金分割辅助线，快速搭建画面结构。',
    highlights: ['结构网格', '透视参考', '手势库'],
  },
  {
    id: 'coloring',
    title: '配色与质感',
    description: '调节配色方案、笔刷压力曲线与材质贴图，让画面更具层次。',
    highlights: ['调色盘', '笔刷管理', '纹理贴图'],
  },
  {
    id: 'finalize',
    title: '光影与导出',
    description: '应用灯光预设、生成动态 timelapse，并导出多分辨率版本。',
    highlights: ['灯光预设', '动态录制', '格式导出'],
  },
]

export default function VisualCreativeWorkspace() {
  const { projects, templates, createProject, updateProjectStage } = useCreativeSpaceStore()
  const { toast } = useToast()

  const visualProjects = useMemo(
    () => projects.filter(project => project.discipline === 'visual'),
    [projects]
  )

  const visualTemplates = useMemo(
    () => templates.filter(template => template.discipline === 'visual'),
    [templates]
  )

  const handleCreateVisualProject = () => {
    const project = createProject({
      title: '霓虹街景速写',
      discipline: 'visual',
      moodTag: '霓虹',
    })
    toast({
      title: '已创建美术项目',
      description: `《${project.title}》已保存到项目列表，画布与调色盘均可自定义。`,
    })
  }

  const handlePromoteStage = (projectId: string, stage: CreativeStage) => {
    updateProjectStage(projectId, stage)
    toast({
      title: '阶段已推进',
      description: `当前项目已切换到「${CREATIVE_STAGE_LABEL[stage]}」。`,
    })
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <section className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-purple-400/30 bg-gradient-to-r from-purple-900 via-purple-800 to-purple-900 p-8 text-white shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
                  <Palette className="h-4 w-4" />
                  Creative Space · Visual Lab
                </span>
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                  多图层画布、调色盘与生成式灵感的视觉创作工作室
                </h1>
                <p className="max-w-2xl text-sm text-slate-200">
                  自由切换主题调色、调用素材与图层样式，支持 AI 灵感建议与 timelapse 录制，与你的音乐项目实时联动，打造故事感十足的画面。
                </p>
              </div>
              <div className="flex flex-col items-end gap-3">
                <Button onClick={handleCreateVisualProject} size="lg" className="gap-2 bg-purple-500 text-white hover:bg-purple-400">
                  <Sparkles className="h-4 w-4" />
                  新建画布项目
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
                  <CardTitle className="text-lg">项目统计</CardTitle>
                  <CardDescription className="text-slate-200">
                    当前共有 {visualProjects.length} 个画布在进行中
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-200">
                  <p>· AI 参考图生成器</p>
                  <p>· 图层快照对比</p>
                  <p>· 共享图库与素材管理</p>
                </CardContent>
              </Card>
              <Card className="border-white/10 bg-white/5 text-white">
                <CardHeader>
                  <CardTitle className="text-lg">笔刷系统</CardTitle>
                  <CardDescription className="text-slate-200">
                    支持导入 Photoshop、Procreate 笔刷并管理预设
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-200">
                  <p>· 压感曲线编辑</p>
                  <p>· 材质贴图一键应用</p>
                  <p>· 收藏夹与标签分类</p>
                </CardContent>
              </Card>
              <Card className="border-white/10 bg-white/5 text-white">
                <CardHeader>
                  <CardTitle className="text-lg">导出体验</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-slate-200">
                  <p>· 多尺寸导出预设</p>
                  <p>· 一键生成动态 timelapse</p>
                  <p>· 与音乐项目同步发布</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section>
          <Tabs defaultValue="sketch" className="space-y-6">
            <TabsList className="w-full justify-start overflow-x-auto">
              {CANVAS_WORKFLOWS.map(flow => (
                <TabsTrigger key={flow.id} value={flow.id} className="gap-2">
                  {flow.id === 'sketch' && <Layers className="h-4 w-4" />}
                  {flow.id === 'coloring' && <Brush className="h-4 w-4" />}
                  {flow.id === 'finalize' && <PanelTop className="h-4 w-4" />}
                  {flow.title}
                </TabsTrigger>
              ))}
            </TabsList>
            {CANVAS_WORKFLOWS.map(flow => (
              <TabsContent key={flow.id} value={flow.id} className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>{flow.title}</CardTitle>
                    <CardDescription>{flow.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    {flow.highlights.map(item => (
                      <div key={item} className="flex items-center gap-2">
                        <Badge variant="outline">{item}</Badge>
                        <span>可与灵感墙模版联动，保存自定义预设。</span>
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
              <CardTitle>美术项目列表</CardTitle>
              <CardDescription>管理画布版本、关联音乐项目并快速导出。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {visualProjects.map(project => (
                <div key={project.id} className="rounded-lg border border-border/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="flex items-center gap-2 text-lg font-semibold">
                        {project.title}
                        {project.isStarred && <Star className="h-4 w-4 text-amber-400" />}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        最近更新：{new Date(project.updatedAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/creative-space/visual/${project.id}`}>
                          打开画布
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <Link href="/creative-space/music">
                          关联音乐
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handlePromoteStage(project.id, project.stage === 'draft' ? 'production' : 'polish')}
                      >
                        推进阶段
                      </Button>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    当前阶段：{CREATIVE_STAGE_LABEL[project.stage]}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>灵感模板</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {visualTemplates.map(template => (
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
                    <div className="mt-2 flex flex-wrap gap-2">
                      {template.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>外拍与素材</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <div className="rounded-md border border-border/60 p-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <Camera className="h-4 w-4" />
                    户外采集计划
                  </div>
                  <p className="mt-1 text-xs leading-5">
                    使用手机 App 快速扫图上传，自动同步到素材库并生成配色板。
                  </p>
                </div>
                <div className="rounded-md border border-border/60 p-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <Lightbulb className="h-4 w-4" />
                    AI 灵感提示
                  </div>
                  <p className="mt-1 text-xs leading-5">
                    输入关键词即可生成构图建议与材质参考，可直接拖拽到画布。
                  </p>
                </div>
                <Button asChild variant="ghost" size="sm" className="gap-1">
                  <Link href="/docs/creative-space">
                    <Shapes className="h-4 w-4" />
                    查看完整素材指南
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

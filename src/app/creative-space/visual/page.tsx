'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
    highlights: ['调色轮', '笔刷管理', '纹理贴图'],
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
    <div className="space-y-10 text-white">
      <section className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-900 via-purple-800 to-purple-900 p-8 text-white shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
                <Palette className="h-4 w-4" />
                Creative Space · Visual Lab
              </span>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                多图层画布、调色盘与生成式灵感的视觉创作工作室
              </h1>
              <p className="max-w-2xl text-sm text-white/70">
                自由切换主题调色，调用素材与图层样式，支持 AI 灵感建议与 timelapse 录制，与你的音乐项目实时联动，打造故事感十足的画面。
              </p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <Button onClick={handleCreateVisualProject} size="lg" className="gap-2 bg-purple-500 text-white hover:bg-purple-400">
                <Sparkles className="h-4 w-4" />
                新建画布项目
              </Button>
              <Button asChild variant="outline" size="sm" className="border-white/40 text-white hover:bg-white/10">
                <Link href="/creative-space">返回创意空间主页</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">项目统计</CardTitle>
                <CardDescription className="text-white/70">
                  当前共有 {visualProjects.length} 个画布在进行。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-white/70">
                <p>· AI 参考图生成：已启用</p>
                <p>· 图层快照：支持差异对比</p>
                <p>· 画布预设：8 套主题可用</p>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">灵感墙</CardTitle>
                <CardDescription className="text-white/70">
                  每日更新跨风格灵感，并可导入画布。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-white/70">
                <p>· 风格标签：赛博朋克、插画、像素艺术</p>
                <p>· 支持一键生成构图草图</p>
                <p>· 可与音乐项目互相引用</p>
              </CardContent>
            </Card>
            <Card className="border-white/10 bg-white/5 text-white">
              <CardHeader>
                <CardTitle className="text-lg">素材管理</CardTitle>
                <CardDescription className="text-white/70">
                  与媒体库互通，支持 HDR 与 LUT。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-white/70">
                <p>· 自动生成配色板与纹理预览</p>
                <p>· 素材一键拖拽上画布</p>
                <p>· 支持离线缓存与版本对比</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">画布流程</h2>
          <Button asChild variant="secondary" size="sm" className="bg-white/10 text-white hover:bg-white/20">
            <Link href="/creative-space?highlight=visual-flow">查看操作指南</Link>
          </Button>
        </div>

        <Tabs defaultValue={CANVAS_WORKFLOWS[0].id} className="space-y-4">
          <TabsList className="w-full flex-wrap justify-start gap-2 bg-white/5 p-1">
            {CANVAS_WORKFLOWS.map(flow => (
              <TabsTrigger
                key={flow.id}
                value={flow.id}
                className="flex-1 rounded-full text-sm text-white data-[state=active]:bg-purple-500 data-[state=active]:text-white"
              >
                {flow.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {CANVAS_WORKFLOWS.map(flow => (
            <TabsContent key={flow.id} value={flow.id} className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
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
                <Card className="border-white/10 bg-background/80 text-foreground">
                  <CardHeader>
                    <CardTitle className="text-base">画布设置建议</CardTitle>
                    <CardDescription>
                      根据流程自动推荐分辨率、图层样式与笔刷组合。
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <Brush className="h-4 w-4" />
                      <span>压力感应笔刷组合</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <PanelTop className="h-4 w-4" />
                      <span>图层分组模板</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Layers className="h-4 w-4" />
                      <span>材质贴图建议</span>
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
            <CardTitle>美术项目列表</CardTitle>
            <CardDescription className="text-white/70">管理画布版本、关联音乐项目并快速导出。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {visualProjects.map(project => (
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
                      <Link href={`/creative-space/visual/${project.id}`}>打开画布</Link>
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="text-white/80 hover:text-white">
                      <Link href="/creative-space/music">关联音乐</Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="bg-purple-500/80 text-white hover:bg-purple-500"
                      onClick={() => handlePromoteStage(project.id, project.stage === 'draft' ? 'production' : 'polish')}
                    >
                      推进阶段
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-xs text-white/60">当前阶段：{CREATIVE_STAGE_LABEL[project.stage]}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>灵感模板</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {visualTemplates.map(template => (
                <div key={template.id} className="rounded-md border border-white/10 bg-black/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{template.title}</span>
                    <Badge variant="secondary" className="bg-white/15 text-white">
                      {CREATIVE_DIFFICULTY_LABEL[template.difficulty]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-white/70">{template.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {template.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="border-white/40 text-xs text-white">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <CardTitle>外拍与素材</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-white/80">
              <div className="rounded-md border border-white/10 bg-black/20 p-3">
                <div className="flex items-center gap-2 text-white">
                  <Camera className="h-4 w-4" />
                  户外采集计划
                </div>
                <p className="mt-1 text-xs leading-5 text-white/70">
                  使用手机 App 快速扫图上传，自动同步到素材库并生成配色板。
                </p>
              </div>
              <div className="rounded-md border border-white/10 bg-black/20 p-3">
                <div className="flex items-center gap-2 text-white">
                  <Lightbulb className="h-4 w-4" />
                  AI 灵感提示
                </div>
                <p className="mt-1 text-xs leading-5 text-white/70">
                  输入关键词即可生成构图建议与材质参考，可直接拖拽到画布。
                </p>
              </div>
              <Button asChild variant="ghost" size="sm" className="gap-1 text-white/80 hover:text-white">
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
  )
}

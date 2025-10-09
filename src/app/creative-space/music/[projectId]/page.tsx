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
  AudioLines,
  Drum,
  Layers2,
  ListMusic,
  Mic2,
  Piano,
  Rocket,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Waves,
} from 'lucide-react'

const TRACK_TYPES = [
  { id: 'melody', label: '旋律', icon: Piano },
  { id: 'rhythm', label: '鼓组', icon: Drum },
  { id: 'bass', label: '低音', icon: Waves },
  { id: 'vocal', label: '人声', icon: Mic2 },
]

export default function MusicProjectWorkspace() {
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
          <h1 className="text-2xl font-semibold">未找到对应的音乐项目</h1>
          <p className="mt-2 text-sm text-white/70">
            请返回创意空间或新建一个项目后再试一次。
          </p>
        </div>
        <Button onClick={() => router.push('/creative-space/music')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          返回音乐工作台
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Button asChild variant="ghost" size="sm" className="gap-2 px-0 text-white/70">
            <Link href="/creative-space/music">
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
          <Button variant="secondary" className="gap-2 bg-primary/80 text-primary-foreground hover:bg-primary">
            <Share2 className="h-4 w-4" />
            邀请协作者
          </Button>
          <Button variant="outline" className="gap-2 border-white/40 text-white hover:bg-white/10">
            <Rocket className="h-4 w-4" />
            导出预览
          </Button>
        </div>
      </div>

      <Card className="border-white/10 bg-white/5 text-white">
        <CardHeader>
          <CardTitle>多轨时间线</CardTitle>
          <CardDescription className="text-white/70">
            标记段落、循环片段、自动化与采样一目了然。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-dashed border-white/20 bg-black/30 p-6 text-sm text-white/70">
            时间线编辑区域将在接入 Tone.js / Web Audio 后展示轨道、片段与自动化曲线。当前阶段用于展示结构标记和制作说明，便于前期规划。
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {TRACK_TYPES.map(track => {
              const Icon = track.icon
              return (
                <div
                  key={track.id}
                  className="rounded-lg border border-white/10 bg-black/30 p-4 shadow-sm hover:border-primary/40"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="font-medium">{track.label}</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-white/70">
                    在此配置虚拟乐器、采样源与效果链，支持绑定 MIDI 输入与自动化宏。
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/60">
                    <Badge variant="outline" className="border-white/40">
                      片段 {Math.floor(Math.random() * 4) + 2}
                    </Badge>
                    <Badge variant="outline" className="border-white/40">
                      插件 {Math.floor(Math.random() * 3) + 1}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="instruments" className="space-y-6">
        <TabsList className="flex w-full flex-wrap justify-start gap-2 bg-white/5 p-1">
          <TabsTrigger value="instruments" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Piano className="h-4 w-4" />
            乐器与采样
          </TabsTrigger>
          <TabsTrigger value="fx" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <SlidersHorizontal className="h-4 w-4" />
            效果器链
          </TabsTrigger>
          <TabsTrigger value="structure" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <AudioLines className="h-4 w-4" />
            结构标记
          </TabsTrigger>
          <TabsTrigger value="versions" className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Layers2 className="h-4 w-4" />
            版本历史
          </TabsTrigger>
        </TabsList>
        <TabsContent value="instruments">
          <Card>
            <CardHeader>
              <CardTitle>乐器与采样库</CardTitle>
              <CardDescription>管理虚拟乐器、音色预设及 AI 生成伴奏素材。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 支持导入 VST/VST3 乐器，自动匹配映射模板与宏控制。</p>
              <p>· AI 和声助手可根据当前调式生成和声与贝斯线建议。</p>
              <p>· 采样管理器按 BPM/调式排序，一键拖拽至时间线。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="fx">
          <Card>
            <CardHeader>
              <CardTitle>效果器链</CardTitle>
              <CardDescription>调节 EQ、压缩、混响与母带预设，支持链路快照。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 通过拖拽调整处理顺序，实时查看频谱与动态曲线。</p>
              <p>· 预设库内置不同风格的母带链，可一键应用与对比。</p>
              <p>· 支持自动增益匹配，避免混音阶段音量偏移。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="structure">
          <Card>
            <CardHeader>
              <CardTitle>结构标记与编排备忘</CardTitle>
              <CardDescription>规划 Intro / Verse / Chorus 等段落，并同步到协作成员。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 可为每个片段记录灵感来源、对标作品与演奏要点。</p>
              <p>· 支持与视觉项目关联，确保音乐与画面节奏统一。</p>
              <p>· 标记变化点后会出现在导出时轴中，方便后期剪辑。</p>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="versions">
          <Card>
            <CardHeader>
              <CardTitle>版本历史</CardTitle>
              <CardDescription>自动保存的快照列表，可对比差异并一键回滚。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>· 每次导出或协作者提交都会生成快照，包含备注与标签。</p>
              <p>· 支持 A/B 听感对比与指标图表，可快速定位差异点。</p>
              <p>· 与 Supabase 存储联动，后续可持久化到云端。</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Separator className="border-white/10" />

      <Card className="border-white/10 bg-white/5 text-white">
        <CardHeader>
          <CardTitle>创作备忘</CardTitle>
          <CardDescription className="text-white/70">记录下一步行动与灵感提示，保持创作节奏。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <ListMusic className="h-4 w-4 text-primary" />
            <p className="mt-2 text-sm font-medium">完善副歌合成器分层</p>
            <p className="mt-1 text-xs text-white/70">参考模板《Synthwave Dream》，补齐高频铺底与脉冲节奏。</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <Share2 className="h-4 w-4 text-primary" />
            <p className="mt-2 text-sm font-medium">邀请搭档录制吉他 Solo</p>
            <p className="mt-1 text-xs text-white/70">发送项目链接与参考片段，收集两版不同风格的演奏。</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/30 p-4">
            <Sparkles className="h-4 w-4 text-primary" />
            <p className="mt-2 text-sm font-medium">尝试 AI 和声拓展</p>
            <p className="mt-1 text-xs text-white/70">使用 Creative Space AI 助手生成和声示例，挑选合适方案。</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

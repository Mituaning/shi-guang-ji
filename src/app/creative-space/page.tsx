'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { CreativeSpaceHero } from '@/components/creative-space/CreativeSpaceHero'
import { CreativeDisciplineGrid } from '@/components/creative-space/CreativeDisciplineGrid'
import { CreativeProjectList } from '@/components/creative-space/CreativeProjectList'
import { CreativeTemplateGallery } from '@/components/creative-space/CreativeTemplateGallery'
import { CreativeResourceSpotlight } from '@/components/creative-space/CreativeResourceSpotlight'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { useCreativeSpaceStore } from '@/stores/creativeSpaceStore'
import { CREATIVE_DISCIPLINE_LABEL, type CreativeDiscipline } from '@/types/creative'
import { Flame, PlusCircle, Workflow } from 'lucide-react'

const QUICK_START_TITLES: Record<CreativeDiscipline, string> = {
  music: '即兴 Jam Session',
  visual: '灵感速描画布',
  literature: '故事火花笔记',
}

export default function CreativeSpacePage() {
  const {
    disciplines,
    projects,
    templates,
    resources,
    activeDiscipline,
    setActiveDiscipline,
    createProject,
    updateProjectStage,
    toggleProjectStar,
    duplicateFromTemplate,
  } = useCreativeSpaceStore()
  const { toast } = useToast()

  const disciplineFilters: Array<'all' | CreativeDiscipline> = useMemo(
    () => ['all', ...disciplines.map(item => item.id)],
    [disciplines]
  )

  const filteredProjects = useMemo(() => {
    if (activeDiscipline === 'all') {
      return projects.slice(0, 4)
    }
    return projects.filter(project => project.discipline === activeDiscipline)
  }, [projects, activeDiscipline])

  const totalProjects = projects.length
  const activeCount = projects.filter(project => project.progress < 100).length

  const handleQuickStart = () => {
    const defaultDiscipline: CreativeDiscipline = activeDiscipline === 'all' ? 'music' : activeDiscipline
    const project = createProject({
      title: QUICK_START_TITLES[defaultDiscipline],
      discipline: defaultDiscipline,
    })
    toast({
      title: '已创建灵感草稿',
      description: `《${project.title}》已准备就绪，快到 ${CREATIVE_DISCIPLINE_LABEL[project.discipline]} 页面继续创作吧！`,
    })
  }

  const handleUseTemplate = (templateId: string) => {
    const project = duplicateFromTemplate(templateId)
    if (!project) return

    toast({
      title: '模板已应用',
      description: `《${project.title}》已加入项目列表，并已为你标记为收藏。`,
    })
  }

  return (
    <div className="space-y-12">
      <CreativeSpaceHero totalProjects={totalProjects} activeProjects={activeCount} onQuickStart={handleQuickStart} />

      <section id="disciplines" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-white">创作领域导航</h2>
            <p className="text-sm text-white/70">
              选择音乐、美术、文字工作台，自定义创作流程并串联跨媒介灵感。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {disciplineFilters.map(filter => (
              <Button
                key={filter}
                size="sm"
                variant={filter === activeDiscipline ? 'secondary' : 'ghost'}
                className={filter === activeDiscipline ? 'bg-white/20 text-white shadow' : 'text-white/70 hover:text-white'}
                onClick={() => setActiveDiscipline(filter)}
              >
                {filter === 'all' ? '全部' : CREATIVE_DISCIPLINE_LABEL[filter]}
              </Button>
            ))}
          </div>
        </div>

        <CreativeDisciplineGrid disciplines={disciplines} />
      </section>

      <section id="projects" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white">
            <Flame className="h-5 w-5 text-orange-300" />
            <h2 className="text-2xl font-semibold">我的创作动力</h2>
          </div>
          <Button asChild variant="outline" size="sm" className="gap-2 border-white/30 text-white hover:bg-white/10">
            <Link href="/media">
              <Workflow className="h-4 w-4" />
              查看作品集
            </Link>
          </Button>
        </div>

        <CreativeProjectList
          title="活跃项目"
          projects={filteredProjects}
          activeDiscipline={activeDiscipline}
          onChangeStage={updateProjectStage}
          onToggleStar={toggleProjectStar}
        />
      </section>

      <section id="templates" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white">
            <PlusCircle className="h-5 w-5 text-primary" />
            <h2 className="text-2xl font-semibold">模板灵感墙</h2>
          </div>
          <Button asChild variant="secondary" size="sm" className="bg-white/10 text-white hover:bg-white/20">
            <Link href="/creative-space/music#templates">查看更多模板</Link>
          </Button>
        </div>

        <CreativeTemplateGallery templates={templates.slice(0, 6)} onUseTemplate={handleUseTemplate} />
      </section>

      <section id="resources" className="space-y-4">
        <CreativeResourceSpotlight resources={resources.slice(0, 6)} />
      </section>

      <Separator className="border-white/10" />

      <section id="coming-soon" className="grid gap-4 md:grid-cols-2">
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader>
            <CardTitle>协同创作路线图</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-white/80">
            <p>· 支持邀请好友实时协作，提供在线演示与音视频通话连线。</p>
            <p>· 每次保存自动创建版本快照，可对比差异并一键回滚。</p>
            <p>· 即将上线跨媒介看板，将音乐和视觉进度串联在一张图表中。</p>
          </CardContent>
        </Card>
        <Card className="border-white/10 bg-white/5 text-white">
          <CardHeader>
            <CardTitle>接下来的功能排期</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-white/80">
            <p>· AI 旋律扩写与色彩搭配建议，支持自定义提示词。</p>
            <p>· 与打卡、日记模块联动，将心情数据融入创作灵感库。</p>
            <p>· Electron 桌面端提供音频插件桥接与离线素材缓存。</p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

'use client'

import { useMemo } from 'react'
import Link from 'next/link'

import '@/styles/auth.css'

import { CreativeSpaceHero } from '@/components/creative-space/CreativeSpaceHero'
import { CreativeDisciplineGrid } from '@/components/creative-space/CreativeDisciplineGrid'
import { CreativeProjectList } from '@/components/creative-space/CreativeProjectList'
import { CreativeTemplateGallery } from '@/components/creative-space/CreativeTemplateGallery'
import { CreativeResourceSpotlight } from '@/components/creative-space/CreativeResourceSpotlight'
import { OrbLayer } from '@/components/decorations/OrbLayer'
import { GlassSection } from '@/components/layout/GlassLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    <div className="relative overflow-hidden rounded-[32px] app-gradient-bg px-4 py-10 sm:px-6 md:px-10">
      <OrbLayer preset="hero" className="z-0" />

      <div className="relative z-10 flex flex-col gap-10">
        <GlassSection
          title="创意概览"
          description="集中管理音乐、美术、文字创作，快速串联灵感、模板与学习资源。"
          glassStrength="soft"
        >
          <CreativeSpaceHero totalProjects={totalProjects} activeProjects={activeCount} onQuickStart={handleQuickStart} />
        </GlassSection>

        <GlassSection
          title="创作领域导航"
          description="切换工作台即可查看对应项目和工具，快速进入专注创作状态。"
          actions={
            <div className="flex flex-wrap gap-2">
              {disciplineFilters.map(filter => {
                const isActive = filter === activeDiscipline
                return (
                  <Button
                    key={filter}
                    size="sm"
                    variant={isActive ? 'default' : 'outline'}
                    className={isActive ? 'btn-gradient px-4' : 'px-4'}
                    onClick={() => setActiveDiscipline(filter)}
                  >
                    {filter === 'all' ? '全部' : CREATIVE_DISCIPLINE_LABEL[filter]}
                  </Button>
                )
              })}
            </div>
          }
        >
          <CreativeDisciplineGrid disciplines={disciplines} />
        </GlassSection>

        <GlassSection
          title="我的创作项目"
          description="按领域查看正在推进的作品，可直接调整阶段或标记收藏。"
          actions={
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/media">
                <Workflow className="h-4 w-4" />
                查看作品集
              </Link>
            </Button>
          }
        >
          <CreativeProjectList
            title="活跃项目"
            projects={filteredProjects}
            activeDiscipline={activeDiscipline}
            onChangeStage={updateProjectStage}
            onToggleStar={toggleProjectStar}
          />
        </GlassSection>

        <GlassSection
          title="模板灵感墙"
          description="从精选模板快速启动创作，也可以复制为草稿继续打磨。"
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href="/creative-space/music#templates">
                <PlusCircle className="mr-2 h-4 w-4" />
                查看更多模板
              </Link>
            </Button>
          }
        >
          <CreativeTemplateGallery templates={templates.slice(0, 6)} onUseTemplate={handleUseTemplate} />
        </GlassSection>

        <GlassSection
          title="灵感学习中心"
          description="快速浏览微课程、创作挑战与工具包，持续补给创意能量。"
        >
          <CreativeResourceSpotlight resources={resources.slice(0, 6)} />
        </GlassSection>

        <GlassSection
          title="功能排期"
          description="提前了解即将上线的协作与 AI 能力，为创作计划做准备。"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-primary" />
                  协同创作路线图
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· 支持邀请好友实时协作，提供在线演示与音视频连线。</p>
                <p>· 每次保存自动创建版本快照，可对比差异并一键回滚。</p>
                <p>· 即将上线跨媒介看板，将音乐和视觉进度串联在一张图表中。</p>
              </CardContent>
            </Card>
            <Card className="glass-surface">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-primary" />
                  接下来的功能排期
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>· AI 旋律扩写与色彩搭配建议，支持自定义提示词。</p>
                <p>· 与打卡、日记模块联动，将心情数据融入创作灵感库。</p>
                <p>· Electron 桌面端提供音频插件桥接与离线素材缓存。</p>
              </CardContent>
            </Card>
          </div>
        </GlassSection>
      </div>
    </div>
  )
}

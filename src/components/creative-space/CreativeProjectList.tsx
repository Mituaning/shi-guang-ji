import Link from 'next/link'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import {
  CreativeProject,
  CreativeStage,
  CREATIVE_STAGE_LABEL,
  CreativeDiscipline,
  CREATIVE_DISCIPLINE_LABEL,
} from '@/types/creative'
import { CalendarClock, Clock3, Star, StarOff, Users } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const STAGE_OPTIONS: { value: CreativeStage; label: string }[] = Object.entries(CREATIVE_STAGE_LABEL).map(
  ([value, label]) => ({ value: value as CreativeStage, label })
)

interface CreativeProjectListProps {
  title: string
  projects: CreativeProject[]
  activeDiscipline: 'all' | CreativeDiscipline
  onChangeStage?: (projectId: string, stage: CreativeStage) => void
  onToggleStar?: (projectId: string) => void
  projectLinkBuilder?: (project: CreativeProject) => string
}

export function CreativeProjectList({
  title,
  projects,
  activeDiscipline,
  onChangeStage,
  onToggleStar,
  projectLinkBuilder,
}: CreativeProjectListProps) {
  if (projects.length === 0) {
    return (
      <Card className="glass-surface border-dashed border-primary/40">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          当前筛选下暂时没有项目，点击上方的“新建”或“套用模板”即可快速启动新的创作。
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glass-surface">
      <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {activeDiscipline === 'all'
              ? '跨媒介项目总览'
              : `${CREATIVE_DISCIPLINE_LABEL[activeDiscipline]}正在推进的作品`}
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          {projects.length} 个项目
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {projects.map(project => (
          <div
            key={project.id}
            className="glass-surface border border-border/70 p-4 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold">
                    {project.title}
                  </h3>
                  {project.moodTag && <Badge variant="secondary">{project.moodTag}</Badge>}
                  <Badge variant="outline" className="text-xs">
                    {CREATIVE_DISCIPLINE_LABEL[project.discipline]}
                  </Badge>
                  {project.isStarred && <Star className="h-4 w-4 text-amber-400" />}
                </div>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  协作成员：{project.collaborators.join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onToggleStar && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onToggleStar(project.id)}
                    className="h-9 w-9"
                  >
                    {project.isStarred ? (
                      <Star className="h-4 w-4 text-amber-400" />
                    ) : (
                      <StarOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={
                      projectLinkBuilder
                        ? projectLinkBuilder(project)
                        : `/creative-space/${project.discipline}/${project.id}`
                    }
                  >
                    打开工作台
                  </Link>
                </Button>
                {onChangeStage && (
                  <Select
                    defaultValue={project.stage}
                    onValueChange={value => onChangeStage(project.id, value as CreativeStage)}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue placeholder="调整阶段" />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGE_OPTIONS.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarClock className="h-3.5 w-3.5" />
                  最近更新·{' '}
                  {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true, locale: zhCN })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock3 className="h-3.5 w-3.5" />
                  当前阶段：{CREATIVE_STAGE_LABEL[project.stage]}
                </span>
              </div>
              <Progress value={Math.min(project.progress, 100)} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

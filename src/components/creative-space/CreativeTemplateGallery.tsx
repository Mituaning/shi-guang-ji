import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  CreativeTemplate,
  CREATIVE_DIFFICULTY_LABEL,
  CreativeDiscipline,
  CREATIVE_DISCIPLINE_LABEL,
} from '@/types/creative'
import { Clock, Wand2 } from 'lucide-react'

interface CreativeTemplateGalleryProps {
  templates: CreativeTemplate[]
  onUseTemplate: (templateId: string) => void
}

const difficultyColor: Record<string, string> = {
  入门: 'bg-emerald-500/20 text-emerald-200',
  进阶: 'bg-sky-500/20 text-sky-200',
  专家: 'bg-amber-500/20 text-amber-200',
}

const disciplineTone: Record<CreativeDiscipline, string> = {
  music: 'border-primary/40',
  visual: 'border-purple-400/40',
  literature: 'border-rose-400/40',
}

export function CreativeTemplateGallery({ templates, onUseTemplate }: CreativeTemplateGalleryProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {templates.map(template => {
        const difficultyLabel = CREATIVE_DIFFICULTY_LABEL[template.difficulty]
        return (
          <Card
            key={template.id}
            className={`flex h-full flex-col border ${disciplineTone[template.discipline]} bg-white/5 text-white backdrop-blur`}
          >
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className={difficultyColor[difficultyLabel]}>
                  {difficultyLabel}
                </Badge>
                <Badge variant="outline" className="border-white/30 text-xs text-white">
                  {CREATIVE_DISCIPLINE_LABEL[template.discipline]}
                </Badge>
              </div>
              <CardTitle className="text-lg">{template.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 text-sm text-white/70">
              <p className="leading-6">{template.description}</p>
              <div className="flex flex-wrap gap-2">
                {template.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="border-white/30 text-xs text-white">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs text-white/60">
                <Clock className="h-3.5 w-3.5" />
                预计 {template.durationMinutes} 分钟
              </span>
              <Button
                size="sm"
                className="gap-2 bg-white/15 text-white hover:bg-white/25"
                onClick={() => onUseTemplate(template.id)}
              >
                <Wand2 className="h-4 w-4" />
                快速开始
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}

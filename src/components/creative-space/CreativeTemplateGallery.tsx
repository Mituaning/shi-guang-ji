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
  入门: 'bg-emerald-500/10 text-emerald-500',
  进阶: 'bg-sky-500/10 text-sky-500',
  专家: 'bg-amber-500/10 text-amber-500',
}

const disciplineTone: Record<CreativeDiscipline, string> = {
  music: 'border-primary/40 bg-primary/5',
  visual: 'border-purple-400/40 bg-purple-500/5',
  literature: 'border-rose-400/40 bg-rose-500/5',
}

export function CreativeTemplateGallery({ templates, onUseTemplate }: CreativeTemplateGalleryProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {templates.map(template => {
        const difficultyLabel = CREATIVE_DIFFICULTY_LABEL[template.difficulty]
        return (
          <Card
            key={template.id}
            className={`flex h-full flex-col border ${disciplineTone[template.discipline]}`}
          >
            <CardHeader className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className={difficultyColor[difficultyLabel]}>
                  {difficultyLabel}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {CREATIVE_DISCIPLINE_LABEL[template.discipline]}
                </Badge>
              </div>
              <CardTitle className="text-lg">{template.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 text-sm text-muted-foreground">
              <p className="leading-6 text-foreground/80">
                {template.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {template.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    #{tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                预计 {template.durationMinutes} 分钟
              </span>
              <Button size="sm" className="gap-2" onClick={() => onUseTemplate(template.id)}>
                <Wand2 className="h-4 w-4" />
                快速开启
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
